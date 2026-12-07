import unicodedata

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Document

REFUSAL_MESSAGE = (
    "Je ne peux pas répondre : aucune source du corpus documentaire (fictif) "
    "ne couvre cette question. Reformulez votre question ou contactez le gestionnaire du site."
)

STOPWORDS = {
    "les", "des", "une", "est", "que", "qui", "quoi", "pour", "dans", "par", "sur", "avec",
    "pas", "mon", "ma", "mes", "son", "sa", "ses", "nos", "vos", "leur", "comment", "quel",
    "quelle", "quels", "quelles", "combien", "faut", "faire", "peut", "peux", "puis", "cette",
    "ces", "aux", "elle", "ils", "nous", "vous", "suis", "etre", "avoir", "dois", "doit",
    "quand", "ou",
}


def normalize(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", text.lower())
    stripped = "".join(char for char in decomposed if unicodedata.category(char) != "Mn")
    return "".join(char if char.isalnum() else " " for char in stripped)


def tokenize(text: str) -> list[str]:
    return [token for token in normalize(text).split() if len(token) >= 3 and token not in STOPWORDS]


def matches(token: str, keyword: str) -> bool:
    if token == keyword:
        return True
    prefix = min(6, len(token), len(keyword))
    return prefix >= 5 and token[:prefix] == keyword[:prefix]


def score(question: str, keywords: list[str]) -> int:
    return sum(1 for token in tokenize(question) if any(matches(token, kw) for kw in keywords))


async def list_sources(session: AsyncSession) -> list[dict]:
    documents = list(await session.scalars(select(Document).order_by(Document.reference)))
    return [
        {"reference": document.reference, "title": document.title, "excerpt": document.excerpt}
        for document in documents
    ]


async def answer(session: AsyncSession, question: str) -> dict:
    documents = list(await session.scalars(select(Document)))
    ranked = sorted(
        ((score(question, document.keywords), document) for document in documents),
        key=lambda pair: pair[0],
        reverse=True,
    )
    top = [document for points, document in ranked if points > 0][:2]
    if not top:
        return {"status": "refused", "message": REFUSAL_MESSAGE}

    body = " ".join(f"{document.excerpt} [{index + 1}]" for index, document in enumerate(top))
    return {
        "status": "answered",
        "reponse": f"D'après les documents consultés : {body}",
        "sources": [
            {"reference": document.reference, "title": document.title, "excerpt": document.excerpt}
            for document in top
        ],
    }
