--
-- PostgreSQL database dump
--


-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: agents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.agents (
    id uuid NOT NULL,
    code character varying(16) NOT NULL,
    full_name character varying(120) NOT NULL,
    fonction character varying(32) NOT NULL,
    phone character varying(32),
    site_id uuid NOT NULL,
    user_id uuid,
    is_active boolean NOT NULL,
    CONSTRAINT ck_agents_fonction CHECK (((fonction)::text = ANY ((ARRAY['Agent parking'::character varying, 'Gardien'::character varying, 'Agent de sécurité'::character varying])::text[])))
);


--
-- Name: documents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.documents (
    id uuid NOT NULL,
    title character varying(200) NOT NULL,
    reference character varying(64) NOT NULL,
    excerpt text NOT NULL,
    keywords json NOT NULL,
    site_id uuid
);


--
-- Name: incident_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.incident_events (
    id uuid NOT NULL,
    incident_id uuid NOT NULL,
    status character varying(16) NOT NULL,
    at timestamp with time zone NOT NULL,
    author_user_id uuid,
    author_label character varying(120) NOT NULL,
    comment text
);


--
-- Name: incidents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.incidents (
    id uuid NOT NULL,
    ref character varying(24) NOT NULL,
    category character varying(64) NOT NULL,
    priority character varying(16) NOT NULL,
    status character varying(16) NOT NULL,
    site_id uuid NOT NULL,
    zone_label character varying(64) NOT NULL,
    declared_at timestamp with time zone NOT NULL,
    agent_id uuid,
    description text NOT NULL,
    declarant_label character varying(120) NOT NULL,
    created_by uuid,
    CONSTRAINT ck_incidents_priority CHECK (((priority)::text = ANY ((ARRAY['Basse'::character varying, 'Moyenne'::character varying, 'Haute'::character varying, 'Critique'::character varying])::text[]))),
    CONSTRAINT ck_incidents_status CHECK (((status)::text = ANY ((ARRAY['Nouveau'::character varying, 'Qualifié'::character varying, 'Affecté'::character varying, 'En cours'::character varying, 'Vérifié'::character varying, 'Clos'::character varying, 'Rejeté'::character varying])::text[])))
);


--
-- Name: missions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.missions (
    id uuid NOT NULL,
    code character varying(16) NOT NULL,
    title character varying(160) NOT NULL,
    agent_id uuid NOT NULL,
    site_id uuid NOT NULL,
    starts_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone NOT NULL,
    status character varying(32) NOT NULL,
    source character varying(32) NOT NULL,
    CONSTRAINT ck_missions_source CHECK (((source)::text = ANY ((ARRAY['manager'::character varying, 'guard_request'::character varying])::text[]))),
    CONSTRAINT ck_missions_status CHECK (((status)::text = ANY ((ARRAY['Planifiée'::character varying, 'En cours'::character varying, 'Terminée'::character varying, 'Annulée'::character varying])::text[])))
);


--
-- Name: parking_zones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.parking_zones (
    id uuid NOT NULL,
    code character varying(8) NOT NULL,
    name character varying(80) NOT NULL,
    site_id uuid NOT NULL,
    level character varying(32)
);


--
-- Name: place_changes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.place_changes (
    id uuid NOT NULL,
    place_id uuid NOT NULL,
    from_state character varying(16) NOT NULL,
    to_state character varying(16) NOT NULL,
    author_user_id uuid,
    author_label character varying(120) NOT NULL,
    at timestamp with time zone NOT NULL,
    reason character varying(200)
);


--
-- Name: places; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.places (
    id uuid NOT NULL,
    zone_id uuid NOT NULL,
    code character varying(16) NOT NULL,
    state character varying(16) NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    CONSTRAINT ck_places_state CHECK (((state)::text = ANY ((ARRAY['Libre'::character varying, 'Occupée'::character varying, 'Indisponible'::character varying])::text[])))
);


--
-- Name: pointages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pointages (
    id uuid NOT NULL,
    agent_id uuid NOT NULL,
    type character varying(16) NOT NULL,
    at timestamp with time zone NOT NULL,
    source character varying(16) NOT NULL,
    CONSTRAINT ck_pointages_source CHECK (((source)::text = ANY ((ARRAY['qr'::character varying, 'manual'::character varying])::text[]))),
    CONSTRAINT ck_pointages_type CHECK (((type)::text = ANY ((ARRAY['Entrée'::character varying, 'Sortie'::character varying])::text[])))
);


--
-- Name: resident_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.resident_requests (
    id uuid NOT NULL,
    resident_id uuid NOT NULL,
    type character varying(64) NOT NULL,
    status character varying(16) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    decided_at timestamp with time zone,
    decided_by character varying(120),
    comment text,
    CONSTRAINT ck_requests_status CHECK (((status)::text = ANY ((ARRAY['En attente'::character varying, 'Acceptée'::character varying, 'Refusée'::character varying])::text[])))
);


--
-- Name: residents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.residents (
    id uuid NOT NULL,
    code character varying(16) NOT NULL,
    full_name character varying(120) NOT NULL,
    site_id uuid NOT NULL,
    unit_label character varying(80) NOT NULL,
    user_id uuid,
    card_number character varying(32) NOT NULL,
    card_status character varying(16) NOT NULL,
    CONSTRAINT ck_residents_card CHECK (((card_status)::text = ANY ((ARRAY['Active'::character varying, 'Bloquée'::character varying])::text[])))
);


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id uuid NOT NULL,
    token_hash character varying(64) NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    expires_at timestamp with time zone NOT NULL
);


--
-- Name: shifts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shifts (
    id uuid NOT NULL,
    agent_id uuid NOT NULL,
    site_id uuid NOT NULL,
    date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    label character varying(120) NOT NULL
);


--
-- Name: sites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sites (
    id uuid NOT NULL,
    code character varying(32) NOT NULL,
    name character varying(120) NOT NULL,
    address character varying(200)
);


--
-- Name: user_sites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_sites (
    user_id uuid NOT NULL,
    site_id uuid NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid NOT NULL,
    email character varying(200) NOT NULL,
    password_hash character varying(200) NOT NULL,
    full_name character varying(120) NOT NULL,
    role character varying(32) NOT NULL,
    is_active boolean NOT NULL,
    CONSTRAINT ck_users_role CHECK (((role)::text = ANY ((ARRAY['resident'::character varying, 'agent_parking'::character varying, 'gardien'::character varying, 'gestionnaire'::character varying, 'responsable_securite'::character varying, 'admin'::character varying])::text[])))
);


--
-- Data for Name: agents; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.agents (id, code, full_name, fonction, phone, site_id, user_id, is_active) FROM stdin;
3dfb9247-b198-4823-8a48-0a079f5b21d3	AG-01	Y. Démo	Agent parking	\N	0ffb250f-4349-4c3d-8d44-83cd7381b177	08c3f8da-87e9-4dc6-af3a-f87bb0cf48d7	t
f8a5df2f-73ec-45bd-91be-a9db986eb9a1	AG-02	S. Exemple	Gardien	\N	0ffb250f-4349-4c3d-8d44-83cd7381b177	6948025e-f179-4711-9617-e01a452f34a1	t
002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	AG-03	K. Fictif	Gardien	\N	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	\N	t
acc8a7e5-28e2-40f9-ad42-d800a1174741	AG-04	M. Test	Agent parking	\N	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	\N	t
58becea4-ea19-40fd-a12f-26de1c2b9711	AG-05	R. Modèle	Agent de sécurité	\N	5266ef0a-a0fb-4ace-a192-633b25fc86e7	\N	t
\.


--
-- Data for Name: documents; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.documents (id, title, reference, excerpt, keywords, site_id) FROM stdin;
b3db4918-018c-43d3-927e-5d20d5e21ec9	Règlement de stationnement — Résidence Les Orangers (document fictif)	REG-PARK-01, art. 4	Le stationnement est limité aux places attribuées. Les places visiteurs sont utilisables 4 heures au maximum. Tout véhicule gênant fait l'objet d'un signalement à l'agent parking.	["stationnement", "stationner", "parking", "place", "visiteur", "vehicule", "voiture", "garer", "genant"]	\N
b6690556-d0fd-496e-9957-979ce48f1dc8	Procédure de déclaration d'incident (document fictif)	PROC-INC-02, §2	Tout incident est déclaré avec une catégorie, une zone et une description. Il est ensuite qualifié par le gestionnaire puis affecté à un agent. Le statut évolue jusqu'à la vérification et la clôture.	["incident", "declarer", "declaration", "signaler", "signalement", "statut", "qualification", "cloture", "probleme"]	\N
bea1bd7d-a308-48a7-b2fe-d76f4a4068c3	Charte des rondes de gardiennage (document fictif)	CHA-GARD-01, §3	Les rondes ont lieu toutes les deux heures entre 22 h et 6 h. Le gardien pointe son entrée et sa sortie à chaque prise de poste.	["ronde", "gardien", "gardiennage", "nuit", "pointage", "pointer", "poste", "horaire", "surveillance"]	\N
893ecaef-ad8e-4a3b-bce9-8a146677d545	Note d'information — cartes résidents (document fictif)	NOTE-CARTE-03	En cas de perte, la carte d'accès peut être bloquée sur demande auprès du gestionnaire. Une nouvelle carte est remise après vérification. Aucun paiement n'est géré par la plateforme.	["carte", "badge", "perte", "perdu", "bloquer", "blocage", "acces", "renouvellement", "renouveler"]	\N
6e013167-1063-46dd-af58-5118ac4724f7	Consignes en cas d'urgence (document fictif)	CONS-URG-01	En cas de danger immédiat, contactez d'abord les services d'urgence officiels. La plateforme ne remplace en aucun cas les secours.	["urgence", "danger", "secours", "police", "pompier", "pompiers", "accident", "incendie", "feu"]	\N
\.


--
-- Data for Name: incident_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.incident_events (id, incident_id, status, at, author_user_id, author_label, comment) FROM stdin;
b55a2783-9c16-4e1b-a9ed-98d89199ca3c	b9285cd6-6b40-4f3e-a1cf-ce0002107356	Nouveau	2026-12-03 20:52:48.787517+00	\N	Déclaration (générée)	\N
e46cda49-9f72-4764-9cc8-adfe3d4993a4	b9285cd6-6b40-4f3e-a1cf-ce0002107356	Qualifié	2026-12-03 21:37:48.787517+00	\N	Gestionnaire (généré)	\N
2ea87e00-70d3-49cf-95d5-cf071707910e	b9285cd6-6b40-4f3e-a1cf-ce0002107356	Affecté	2026-12-03 22:43:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
51b2237e-defc-43f2-8e59-17e8861852d3	b9285cd6-6b40-4f3e-a1cf-ce0002107356	En cours	2026-12-03 22:49:48.787517+00	\N	Agent de terrain (généré)	\N
ae7b1662-84d2-4b70-a008-5825a1355c7e	b9285cd6-6b40-4f3e-a1cf-ce0002107356	Vérifié	2026-12-03 23:07:48.787517+00	\N	Gestionnaire (généré)	\N
9fbea769-fb64-4aa1-808c-eb9b7109de1a	b9285cd6-6b40-4f3e-a1cf-ce0002107356	Clos	2026-12-03 23:57:48.787517+00	\N	Gestionnaire (généré)	\N
6adbd2c4-280f-4aea-a8bb-8a7f90859d73	559cf878-434a-4eca-b859-9ad99df30557	Nouveau	2026-11-16 04:52:48.787517+00	\N	Déclaration (générée)	\N
a39015e7-4dc0-45b4-86bc-770e7f2d57dd	559cf878-434a-4eca-b859-9ad99df30557	Qualifié	2026-11-16 05:12:48.787517+00	\N	Gestionnaire (généré)	\N
4dbb1868-62d0-4802-a9b0-c126131f2b49	c51fd873-1efc-446d-ad5a-bb1417e49f2b	Nouveau	2026-11-29 01:52:48.787517+00	\N	Déclaration (générée)	\N
70fa461d-45ca-45bd-8ffb-db083fd17488	c51fd873-1efc-446d-ad5a-bb1417e49f2b	Qualifié	2026-11-29 02:21:48.787517+00	\N	Gestionnaire (généré)	\N
7030e6cd-fbec-491f-82a7-5879a006b3ab	c51fd873-1efc-446d-ad5a-bb1417e49f2b	Affecté	2026-11-29 03:04:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
436937da-978b-47c0-96b8-831b65795923	c51fd873-1efc-446d-ad5a-bb1417e49f2b	En cours	2026-11-29 03:59:48.787517+00	\N	Agent de terrain (généré)	\N
d63be9dd-02cb-4024-b09b-8ffcec970706	d79505e8-88ac-42e4-b3dc-38e8e10ad496	Nouveau	2026-12-05 05:52:48.787517+00	\N	Déclaration (générée)	\N
58a8de4a-ee57-4ecd-9240-ab292077d1b9	d79505e8-88ac-42e4-b3dc-38e8e10ad496	Qualifié	2026-12-05 06:25:48.787517+00	\N	Gestionnaire (généré)	\N
699496dd-fe42-4432-beaf-ec23ef28bf98	d79505e8-88ac-42e4-b3dc-38e8e10ad496	Affecté	2026-12-05 06:57:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
a21e98e2-bc44-4063-b7c6-98bea381419e	1906f13b-8db8-4715-895c-7190bc651886	Nouveau	2026-12-07 20:52:48.787517+00	\N	Déclaration (générée)	\N
efffe203-d9d7-4b41-b3ea-fd8e5648fd72	5eaf4628-125b-410f-9fa9-fe159c7b6cab	Nouveau	2026-11-19 15:52:48.787517+00	\N	Déclaration (générée)	\N
3da2f2bb-f291-4b7b-8d15-64ef4d492916	5eaf4628-125b-410f-9fa9-fe159c7b6cab	Qualifié	2026-11-19 16:56:48.787517+00	\N	Gestionnaire (généré)	\N
7add1aef-a00c-4bc5-99a9-972232c8da17	283be7a6-bab8-4eca-8e9e-7fded77f5915	Nouveau	2026-11-12 06:52:48.787517+00	\N	Déclaration (générée)	\N
e098df29-9735-4141-ab47-5da4fdb27c7f	5aacbc21-3983-4b2f-9252-86b63f779231	Nouveau	2026-12-07 18:52:48.787517+00	\N	Déclaration (générée)	\N
71b358e8-e99a-40ba-8ae8-f68bdbb8adeb	5aacbc21-3983-4b2f-9252-86b63f779231	Qualifié	2026-12-07 19:20:48.787517+00	\N	Gestionnaire (généré)	\N
f7aae538-bbda-4e4f-af3b-5d799d0b39dc	5aacbc21-3983-4b2f-9252-86b63f779231	Affecté	2026-12-07 20:21:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
7505b986-500f-40be-8320-278965619acd	5aacbc21-3983-4b2f-9252-86b63f779231	En cours	2026-12-07 20:42:48.787517+00	\N	Agent de terrain (généré)	\N
6b7e5cf8-1086-4231-9f60-550f43be69a6	00256c0d-8fc1-41ca-a302-73b6ccc5a8dc	Nouveau	2026-11-29 17:52:48.787517+00	\N	Déclaration (générée)	\N
21b73519-5fc7-436f-a3f3-4fb094fe4456	0265c023-51db-40db-8c75-7b8be68fd989	Nouveau	2026-12-06 09:52:48.787517+00	\N	Déclaration (générée)	\N
0a4ee722-7ecf-4e9c-b12a-f7dca4c72074	0265c023-51db-40db-8c75-7b8be68fd989	Qualifié	2026-12-06 10:57:48.787517+00	\N	Gestionnaire (généré)	\N
be9de2ca-a143-4769-a639-c29581c8600d	0265c023-51db-40db-8c75-7b8be68fd989	Affecté	2026-12-06 11:28:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
a3beb9dd-df3e-403b-be88-4b682fc3d0e6	0265c023-51db-40db-8c75-7b8be68fd989	En cours	2026-12-06 12:23:48.787517+00	\N	Agent de terrain (généré)	\N
b862ed40-40d5-4fb2-a1c6-49c404f7fc56	93cb1087-2a5a-4005-88f6-d1d8b2152b23	Nouveau	2026-11-23 17:52:48.787517+00	\N	Déclaration (générée)	\N
38d49c6d-b172-4c63-a86c-fc2562921403	fc1dd943-52e2-48f8-8127-363ff0bfdf5c	Nouveau	2026-12-01 02:52:48.787517+00	\N	Déclaration (générée)	\N
8c5a187b-b042-47f6-99f1-602e4c1e2559	db9afd4d-0588-4dd5-a939-eb5289c3051e	Nouveau	2026-12-07 22:52:48.787517+00	\N	Déclaration (générée)	\N
fcdf9471-1167-4bea-8992-7412b2f33427	db9afd4d-0588-4dd5-a939-eb5289c3051e	Qualifié	2026-12-07 23:04:48.787517+00	\N	Gestionnaire (généré)	\N
9e0859ba-d449-420a-8764-1b44772b3da8	db9afd4d-0588-4dd5-a939-eb5289c3051e	Affecté	2026-12-07 23:38:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
3352a2b5-e649-46ac-9749-c33b20fe5f19	db9afd4d-0588-4dd5-a939-eb5289c3051e	En cours	2026-12-08 00:33:48.787517+00	\N	Agent de terrain (généré)	\N
8af4e531-bb66-4bde-81dc-fcec52f1d6df	19417eaf-eb3b-4746-8d5b-1096cd6b4a6c	Nouveau	2026-11-15 16:52:48.787517+00	\N	Déclaration (générée)	\N
68d012ec-3297-463d-9074-d3c55353c63e	19417eaf-eb3b-4746-8d5b-1096cd6b4a6c	Qualifié	2026-11-15 18:02:48.787517+00	\N	Gestionnaire (généré)	\N
15db82b2-64a9-4488-9a99-191f16cae9ba	19417eaf-eb3b-4746-8d5b-1096cd6b4a6c	Affecté	2026-11-15 18:46:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
0bdb35e4-93cd-4d58-97e2-88227e796980	19417eaf-eb3b-4746-8d5b-1096cd6b4a6c	En cours	2026-11-15 19:23:48.787517+00	\N	Agent de terrain (généré)	\N
f2b6b4c7-fb22-416f-828f-f12842a971ab	19417eaf-eb3b-4746-8d5b-1096cd6b4a6c	Vérifié	2026-11-15 19:53:48.787517+00	\N	Gestionnaire (généré)	\N
1e366b82-d453-47f7-9909-985e9b08a5dc	19417eaf-eb3b-4746-8d5b-1096cd6b4a6c	Clos	2026-11-15 20:37:48.787517+00	\N	Gestionnaire (généré)	\N
3d2b66cb-eee2-47de-b794-6556e337c8a2	0e9fdb70-e0cf-478a-a97d-0477baa33215	Nouveau	2026-11-11 17:52:48.787517+00	\N	Déclaration (générée)	\N
f290aabc-17f5-4ed6-9d23-a141d0e1cc77	0e9fdb70-e0cf-478a-a97d-0477baa33215	Qualifié	2026-11-11 17:57:48.787517+00	\N	Gestionnaire (généré)	\N
4787b5b2-a430-447b-afec-933aea3d828e	d5807be3-e177-4a6f-91c7-788629910bf3	Nouveau	2026-12-07 05:52:48.787517+00	\N	Déclaration (générée)	\N
11ef5f5e-e321-480b-97b2-8484aafd6e24	d5807be3-e177-4a6f-91c7-788629910bf3	Qualifié	2026-12-07 06:40:48.787517+00	\N	Gestionnaire (généré)	\N
62126218-102f-4676-9c5d-0e2e669206c9	d5807be3-e177-4a6f-91c7-788629910bf3	Affecté	2026-12-07 06:52:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
636a9dc4-18db-4362-a30e-6d03eefbec6f	d5807be3-e177-4a6f-91c7-788629910bf3	En cours	2026-12-07 07:27:48.787517+00	\N	Agent de terrain (généré)	\N
35e02c98-22df-45bb-9dd2-b8df298c8efb	928096aa-0780-4596-a55e-ac20167e8895	Nouveau	2026-11-17 04:52:48.787517+00	\N	Déclaration (générée)	\N
cd08ffee-5e0c-4e49-a8d0-6c7637b40633	928096aa-0780-4596-a55e-ac20167e8895	Qualifié	2026-11-17 05:34:48.787517+00	\N	Gestionnaire (généré)	\N
12ef6125-e0d5-489f-a498-a48160ac526a	d7a6fbc0-01bb-4130-970d-86626ca7a63e	Nouveau	2026-12-05 10:52:48.787517+00	\N	Déclaration (générée)	\N
2eb3e8fc-6b97-45a4-a7ae-59f2ead8476d	d7a6fbc0-01bb-4130-970d-86626ca7a63e	Qualifié	2026-12-05 11:22:48.787517+00	\N	Gestionnaire (généré)	\N
d469ecbd-0ece-471b-8334-2eccebf67b29	d7a6fbc0-01bb-4130-970d-86626ca7a63e	Affecté	2026-12-05 12:09:48.787517+00	\N	Gestionnaire (généré)	Affecté à S. Exemple (AG-02)
5e013b41-108b-4b1c-a59a-14eebd2ca186	d7a6fbc0-01bb-4130-970d-86626ca7a63e	En cours	2026-12-05 12:39:48.787517+00	\N	Agent de terrain (généré)	\N
c7f171d7-8757-4037-8edc-519d7afda3b9	d7a6fbc0-01bb-4130-970d-86626ca7a63e	Vérifié	2026-12-05 13:16:48.787517+00	\N	Gestionnaire (généré)	\N
0b7b69ee-9503-4b99-90eb-7fd506a86127	d7a6fbc0-01bb-4130-970d-86626ca7a63e	Clos	2026-12-05 14:24:48.787517+00	\N	Gestionnaire (généré)	\N
2f7dd7f3-39a1-45b4-8da7-b3d82d64ef9a	3179f5d1-84ea-4a31-bfed-d697c952b8a0	Nouveau	2026-12-06 10:52:48.787517+00	\N	Déclaration (générée)	\N
b4abd943-f900-4a78-abd2-d990ac1244a0	3179f5d1-84ea-4a31-bfed-d697c952b8a0	Qualifié	2026-12-06 11:38:48.787517+00	\N	Gestionnaire (généré)	\N
b9805f85-1f84-440a-aa96-ef6f18cb0a76	43e082d8-e373-40bb-a2cf-dd4e6e3e83c5	Nouveau	2026-11-21 12:52:48.787517+00	\N	Déclaration (générée)	\N
ce83f3ca-5e18-4c28-9827-98de3e5c8ed5	43e082d8-e373-40bb-a2cf-dd4e6e3e83c5	Qualifié	2026-11-21 13:05:48.787517+00	\N	Gestionnaire (généré)	\N
b52d35b2-c6dd-4406-a08d-1f27680fa47c	43e082d8-e373-40bb-a2cf-dd4e6e3e83c5	Affecté	2026-11-21 13:28:48.787517+00	\N	Gestionnaire (généré)	Affecté à K. Fictif (AG-03)
9888efd8-ca25-40d4-bb74-073ae2e00644	43e082d8-e373-40bb-a2cf-dd4e6e3e83c5	En cours	2026-11-21 13:36:48.787517+00	\N	Agent de terrain (généré)	\N
578eefd3-dfd6-4eb7-b80d-62e5427cad09	32bfca7e-8542-4390-9f8c-59a9667acc46	Nouveau	2026-12-04 22:52:48.787517+00	\N	Déclaration (générée)	\N
f5368395-c265-44c4-914a-3ef08a1c4789	32bfca7e-8542-4390-9f8c-59a9667acc46	Qualifié	2026-12-04 23:22:48.787517+00	\N	Gestionnaire (généré)	\N
2a85989c-8e0c-4d29-a557-3d145b6ee078	32bfca7e-8542-4390-9f8c-59a9667acc46	Affecté	2026-12-04 23:57:48.787517+00	\N	Gestionnaire (généré)	Affecté à S. Exemple (AG-02)
75cfc331-9ec7-403d-8088-d39f76ea78f7	32bfca7e-8542-4390-9f8c-59a9667acc46	En cours	2026-12-05 00:14:48.787517+00	\N	Agent de terrain (généré)	\N
218f7879-fece-4622-89dc-a26014c8f84d	0692e653-e36f-4be3-85ce-b35c31e9cef9	Nouveau	2026-11-30 06:52:48.787517+00	\N	Déclaration (générée)	\N
d4cdf82c-0990-4fc6-97ca-5537215b36f5	0692e653-e36f-4be3-85ce-b35c31e9cef9	Qualifié	2026-11-30 07:18:48.787517+00	\N	Gestionnaire (généré)	\N
d43ab56a-64cf-4022-9765-659e10c3df34	0692e653-e36f-4be3-85ce-b35c31e9cef9	Affecté	2026-11-30 08:04:48.787517+00	\N	Gestionnaire (généré)	Affecté à K. Fictif (AG-03)
f60d4e97-1500-463d-a69f-0c0547f373dd	0692e653-e36f-4be3-85ce-b35c31e9cef9	En cours	2026-11-30 09:00:48.787517+00	\N	Agent de terrain (généré)	\N
29a08f13-3c93-40c2-b33d-ab1c5f0d1049	0692e653-e36f-4be3-85ce-b35c31e9cef9	Vérifié	2026-11-30 09:35:48.787517+00	\N	Gestionnaire (généré)	\N
4bc01374-40ec-4bd5-a4d1-cb65de497f3a	0692e653-e36f-4be3-85ce-b35c31e9cef9	Clos	2026-11-30 10:13:48.787517+00	\N	Gestionnaire (généré)	\N
20eba07e-bb39-4460-9d96-ba70c0719a6f	144a5764-dc70-40d8-bc83-6e472dff4233	Nouveau	2026-12-08 17:52:48.787517+00	\N	Déclaration (générée)	\N
c0f84f46-0d4b-4d9b-a3d0-355eddd3127f	144a5764-dc70-40d8-bc83-6e472dff4233	Qualifié	2026-12-08 18:40:48.787517+00	\N	Gestionnaire (généré)	\N
91486c81-c4b4-404b-9419-5fb30dfb70e3	144a5764-dc70-40d8-bc83-6e472dff4233	Affecté	2026-12-08 19:23:48.787517+00	\N	Gestionnaire (généré)	Affecté à S. Exemple (AG-02)
48f0ea43-177b-4240-b715-cb902c6f4cec	144a5764-dc70-40d8-bc83-6e472dff4233	En cours	2026-12-08 19:56:48.787517+00	\N	Agent de terrain (généré)	\N
13b983d8-3966-43f9-8458-55358621e567	144a5764-dc70-40d8-bc83-6e472dff4233	Vérifié	2026-12-08 20:28:48.787517+00	\N	Gestionnaire (généré)	\N
22fb202a-a6d7-40fd-9f71-2c8cae40e825	144a5764-dc70-40d8-bc83-6e472dff4233	Clos	2026-12-08 20:35:48.787517+00	\N	Gestionnaire (généré)	\N
4116dc23-43f5-4ec8-94a0-dec09af0f52e	b72e34e3-ccb1-472d-80b0-302c35798246	Nouveau	2026-11-28 11:52:48.787517+00	\N	Déclaration (générée)	\N
d6d88059-4703-46c5-b0f2-055465866ac7	b72e34e3-ccb1-472d-80b0-302c35798246	Qualifié	2026-11-28 11:59:48.787517+00	\N	Gestionnaire (généré)	\N
295c1679-2ea0-4046-9e24-5873bc9c9c43	b72e34e3-ccb1-472d-80b0-302c35798246	Affecté	2026-11-28 12:17:48.787517+00	\N	Gestionnaire (généré)	Affecté à K. Fictif (AG-03)
990305e8-a352-4133-918a-c80192e8a685	e07818b6-cb51-4b2b-a083-30c37da0b163	Nouveau	2026-12-08 17:52:48.787517+00	\N	Déclaration (générée)	\N
4105c560-6ae4-4b3f-a267-128650b7f1de	4d7ef952-1832-43ae-b54a-fda4c9eca83d	Nouveau	2026-12-02 06:52:48.787517+00	\N	Déclaration (générée)	\N
446d89aa-4c94-4430-a016-ced0005105c0	a693148d-c1bb-4c49-a08f-611d18f3a042	Nouveau	2026-11-24 20:52:48.787517+00	\N	Déclaration (générée)	\N
e5170325-05da-48fa-a612-487d2b9c999a	a693148d-c1bb-4c49-a08f-611d18f3a042	Qualifié	2026-11-24 21:36:48.787517+00	\N	Gestionnaire (généré)	\N
e227cbbd-aa49-44a1-9e6d-1762b263e8b0	a693148d-c1bb-4c49-a08f-611d18f3a042	Affecté	2026-11-24 21:55:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
95d2d3ef-7fd7-4d56-8db8-39ca3c0f041c	a693148d-c1bb-4c49-a08f-611d18f3a042	En cours	2026-11-24 22:37:48.787517+00	\N	Agent de terrain (généré)	\N
b5c7fd3d-d7e5-4fdb-94f1-714fc8fa3806	a693148d-c1bb-4c49-a08f-611d18f3a042	Vérifié	2026-11-24 23:45:48.787517+00	\N	Gestionnaire (généré)	\N
a77d8e11-6637-42a7-b22b-53411910aa8a	a693148d-c1bb-4c49-a08f-611d18f3a042	Clos	2026-11-25 00:28:48.787517+00	\N	Gestionnaire (généré)	\N
d4bcc7c5-2fab-4a82-a9ca-8cb60d024403	ac62e8d8-526e-462f-b011-e56bd3295649	Nouveau	2026-11-27 18:52:48.787517+00	\N	Déclaration (générée)	\N
fa3c4e00-9f6f-4a11-a950-75032151b601	ac62e8d8-526e-462f-b011-e56bd3295649	Qualifié	2026-11-27 19:44:48.787517+00	\N	Gestionnaire (généré)	\N
e527e552-6722-4b53-9464-22e93615c1f2	db301070-f04e-4765-89e9-9a5a45347407	Nouveau	2026-11-16 23:52:48.787517+00	\N	Déclaration (générée)	\N
612a3f8d-4405-46a2-9452-5b543ae96d1d	db301070-f04e-4765-89e9-9a5a45347407	Qualifié	2026-11-17 00:51:48.787517+00	\N	Gestionnaire (généré)	\N
876266bf-e28b-49a4-a42d-cf02846e3031	db301070-f04e-4765-89e9-9a5a45347407	Affecté	2026-11-17 01:36:48.787517+00	\N	Gestionnaire (généré)	Affecté à M. Test (AG-04)
cbbe5a15-8c27-443a-b25a-11acd160406b	db301070-f04e-4765-89e9-9a5a45347407	En cours	2026-11-17 02:39:48.787517+00	\N	Agent de terrain (généré)	\N
28861d1f-2984-4572-80b4-26da451f4762	5e0cc93a-8147-4cfc-ae2b-863ed7e33695	Nouveau	2026-12-03 03:52:48.787517+00	\N	Déclaration (générée)	\N
fb7d4429-ef2b-46f8-9065-24ed7f8297d4	5e0cc93a-8147-4cfc-ae2b-863ed7e33695	Qualifié	2026-12-03 04:38:48.787517+00	\N	Gestionnaire (généré)	\N
8626ece6-9c51-402a-91ff-3e4c6b79862c	5e0cc93a-8147-4cfc-ae2b-863ed7e33695	Affecté	2026-12-03 04:53:48.787517+00	\N	Gestionnaire (généré)	Affecté à S. Exemple (AG-02)
3966b4d8-b7f9-4e83-bc97-5c0310ab3d97	02bfdf34-9f66-49c7-ae52-dc23b687bee5	Nouveau	2026-12-04 02:52:48.787517+00	\N	Déclaration (générée)	\N
46839bc2-f4e3-4b5f-8234-ec3e4a5d42dd	02bfdf34-9f66-49c7-ae52-dc23b687bee5	Qualifié	2026-12-04 03:05:48.787517+00	\N	Gestionnaire (généré)	\N
d688cc98-f6ff-46b2-8499-b7887cb72a96	02bfdf34-9f66-49c7-ae52-dc23b687bee5	Affecté	2026-12-04 04:07:48.787517+00	\N	Gestionnaire (généré)	Affecté à Y. Démo (AG-01)
ab2b0662-0cc8-400d-8b43-05bd42d7289b	02bfdf34-9f66-49c7-ae52-dc23b687bee5	En cours	2026-12-04 05:04:48.787517+00	\N	Agent de terrain (généré)	\N
9227f34e-8b50-4e4b-81d0-1cabbe10898d	0bc56ed5-ebfa-480c-9558-5878ad1c711e	Nouveau	2026-11-23 07:52:48.787517+00	\N	Déclaration (générée)	\N
64d3ebc4-1a0d-421c-ab61-0142723cb5f6	0bc56ed5-ebfa-480c-9558-5878ad1c711e	Qualifié	2026-11-23 08:50:48.787517+00	\N	Gestionnaire (généré)	\N
94f57c73-883a-42e0-92a2-0c558ca1ac40	0bc56ed5-ebfa-480c-9558-5878ad1c711e	Affecté	2026-11-23 09:22:48.787517+00	\N	Gestionnaire (généré)	Affecté à M. Test (AG-04)
4032a2b6-faf5-4aa0-9250-cab7f7988996	0bc56ed5-ebfa-480c-9558-5878ad1c711e	En cours	2026-11-23 09:48:48.787517+00	\N	Agent de terrain (généré)	\N
0bc653c8-8090-4469-b3cb-3afbb22d5357	0bc56ed5-ebfa-480c-9558-5878ad1c711e	Vérifié	2026-11-23 10:58:48.787517+00	\N	Gestionnaire (généré)	\N
d6415dbd-87d1-46ae-9f78-5f8519b0d817	f66247ee-9ceb-4bbc-8dec-4be11e06f770	Nouveau	2026-12-05 04:52:48.787517+00	\N	Déclaration (générée)	\N
dd97d5ce-959f-4817-92ce-4854581c8ee3	5093fb52-0ef2-4e60-abc7-02f0d4aa40f9	Nouveau	2026-11-18 20:52:48.787517+00	\N	Déclaration (générée)	\N
36f8676d-b352-4901-9382-fa56de581570	5093fb52-0ef2-4e60-abc7-02f0d4aa40f9	Rejeté	2026-11-18 21:29:48.787517+00	\N	Gestionnaire (généré)	Hors périmètre de la plateforme (généré)
f9e49cc0-c291-4cda-990b-959f20c493d8	05326e6b-a53b-46b5-94cd-277b153ddf6f	Nouveau	2026-11-13 15:52:48.787517+00	\N	Déclaration (générée)	\N
f8234dd0-17c3-435d-9753-d7ef3e735a83	05326e6b-a53b-46b5-94cd-277b153ddf6f	Qualifié	2026-11-13 16:32:48.787517+00	\N	Gestionnaire (généré)	\N
37de18a1-c699-4eb6-80fd-b954b4624871	05326e6b-a53b-46b5-94cd-277b153ddf6f	Affecté	2026-11-13 17:06:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
11078964-8d1e-4e84-8969-6b713c77cb7d	05326e6b-a53b-46b5-94cd-277b153ddf6f	En cours	2026-11-13 17:44:48.787517+00	\N	Agent de terrain (généré)	\N
169ac179-f596-40e8-92cb-41d897f7a62b	05326e6b-a53b-46b5-94cd-277b153ddf6f	Vérifié	2026-11-13 18:30:48.787517+00	\N	Gestionnaire (généré)	\N
0c443a24-b2d6-4f6e-a735-3408e5bcbe42	623afe50-f4ff-4804-b10a-95c222226857	Nouveau	2026-12-03 22:52:48.787517+00	\N	Déclaration (générée)	\N
cedf402b-4c9b-4cab-9460-6c59110950e0	623afe50-f4ff-4804-b10a-95c222226857	Qualifié	2026-12-03 23:23:48.787517+00	\N	Gestionnaire (généré)	\N
886dbd9c-df6e-420f-a42e-99834731b6d6	623afe50-f4ff-4804-b10a-95c222226857	Affecté	2026-12-03 23:35:48.787517+00	\N	Gestionnaire (généré)	Affecté à Y. Démo (AG-01)
b48127fb-a73e-4c90-a7c0-b4f1952f8753	623afe50-f4ff-4804-b10a-95c222226857	En cours	2026-12-04 00:32:48.787517+00	\N	Agent de terrain (généré)	\N
6bba924b-696f-4dc0-a034-d0343300c177	623afe50-f4ff-4804-b10a-95c222226857	Vérifié	2026-12-04 01:28:48.787517+00	\N	Gestionnaire (généré)	\N
c99defd4-3d94-4701-8c6c-55b6f6496734	623afe50-f4ff-4804-b10a-95c222226857	Clos	2026-12-04 02:14:48.787517+00	\N	Gestionnaire (généré)	\N
9c86ee95-9c87-433a-a368-90ec8dcbc429	565a8051-4490-4271-b543-aa0c1901b606	Nouveau	2026-11-23 18:52:48.787517+00	\N	Déclaration (générée)	\N
eb49e696-8fff-44ba-8580-2fcc209e236f	565a8051-4490-4271-b543-aa0c1901b606	Qualifié	2026-11-23 18:56:48.787517+00	\N	Gestionnaire (généré)	\N
c0c19ab3-d5e5-4a13-bafe-72b032a7b85a	565a8051-4490-4271-b543-aa0c1901b606	Affecté	2026-11-23 19:45:48.787517+00	\N	Gestionnaire (généré)	Affecté à S. Exemple (AG-02)
28857b0e-3927-430e-9cff-0a00307c99d3	5bfa5260-3087-410b-8bec-5b2078ac02dd	Nouveau	2026-11-19 13:52:48.787517+00	\N	Déclaration (générée)	\N
856eb737-1d55-4757-b3ce-3ab6384eb5f4	5bfa5260-3087-410b-8bec-5b2078ac02dd	Qualifié	2026-11-19 14:45:48.787517+00	\N	Gestionnaire (généré)	\N
3dd43d28-0dad-4cd1-b393-f4b436b496ea	5bfa5260-3087-410b-8bec-5b2078ac02dd	Affecté	2026-11-19 15:32:48.787517+00	\N	Gestionnaire (généré)	Affecté à K. Fictif (AG-03)
cc44d6f3-a251-438a-b5e5-846544ca961e	5bfa5260-3087-410b-8bec-5b2078ac02dd	En cours	2026-11-19 16:27:48.787517+00	\N	Agent de terrain (généré)	\N
a66d2ea4-53b3-4e24-8f5a-18cb1225bb2a	5bfa5260-3087-410b-8bec-5b2078ac02dd	Vérifié	2026-11-19 16:52:48.787517+00	\N	Gestionnaire (généré)	\N
8c2c61ab-dac3-4e01-a962-70d963e911f4	2db04627-69ee-4cb6-8c20-c7765b33ad67	Nouveau	2026-11-23 13:52:48.787517+00	\N	Déclaration (générée)	\N
62c13758-797b-49c6-8175-ce0241e3e190	2db04627-69ee-4cb6-8c20-c7765b33ad67	Qualifié	2026-11-23 14:55:48.787517+00	\N	Gestionnaire (généré)	\N
7cce585c-c84a-471c-9218-d7e66190130e	2db04627-69ee-4cb6-8c20-c7765b33ad67	Affecté	2026-11-23 15:22:48.787517+00	\N	Gestionnaire (généré)	Affecté à R. Modèle (AG-05)
52954a47-9457-474a-a941-1d7f94388d9e	2db04627-69ee-4cb6-8c20-c7765b33ad67	En cours	2026-11-23 15:32:48.787517+00	\N	Agent de terrain (généré)	\N
523a1e75-a494-471a-b9ee-06af03442f06	2db04627-69ee-4cb6-8c20-c7765b33ad67	Vérifié	2026-11-23 16:09:48.787517+00	\N	Gestionnaire (généré)	\N
91862750-ac66-4b73-adbc-990153796db1	2db04627-69ee-4cb6-8c20-c7765b33ad67	Clos	2026-11-23 17:01:48.787517+00	\N	Gestionnaire (généré)	\N
0aef12fd-6083-432d-b6b8-ffc4eed1ba71	8811da5a-5b9b-4d32-baed-112818b6c7e9	Nouveau	2026-11-25 23:52:48.787517+00	\N	Déclaration (générée)	\N
3a7fa258-9116-4d08-8204-56edb19dfd3e	8811da5a-5b9b-4d32-baed-112818b6c7e9	Qualifié	2026-11-26 00:06:48.787517+00	\N	Gestionnaire (généré)	\N
\.


--
-- Data for Name: incidents; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.incidents (id, ref, category, priority, status, site_id, zone_label, declared_at, agent_id, description, declarant_label, created_by) FROM stdin;
b9285cd6-6b40-4f3e-a1cf-ce0002107356	INC-2026-0001	Éclairage défaillant	Moyenne	Clos	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Espaces verts	2026-12-03 20:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Trace de vandalisme sur une place visiteurs (donnée générée).	Résident (généré)	\N
559cf878-434a-4eca-b859-9ad99df30557	INC-2026-0002	Stationnement gênant	Basse	Qualifié	0ffb250f-4349-4c3d-8d44-83cd7381b177	Local poubelles	2026-11-16 04:52:48.787517+00	\N	Bruit répété signalé en soirée (donnée générée).	Résident (généré)	\N
c51fd873-1efc-446d-ad5a-bb1417e49f2b	INC-2026-0003	Nuisance sonore	Critique	En cours	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Parking	2026-11-29 01:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Trace de vandalisme sur une place visiteurs (donnée générée).	Agent parking (généré)	\N
d79505e8-88ac-42e4-b3dc-38e8e10ad496	INC-2026-0004	Dégradation	Moyenne	Affecté	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Entrée principale	2026-12-05 05:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Néon clignotant au niveau -1 (donnée générée).	Résident (généré)	\N
1906f13b-8db8-4715-895c-7190bc651886	INC-2026-0005	Dégradation	Basse	Nouveau	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Entrée principale	2026-12-07 20:52:48.787517+00	\N	Néon clignotant au niveau -1 (donnée générée).	Résident (généré)	\N
5eaf4628-125b-410f-9fa9-fe159c7b6cab	INC-2026-0006	Dégradation	Moyenne	Qualifié	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Local poubelles	2026-11-19 15:52:48.787517+00	\N	Bruit répété signalé en soirée (donnée générée).	Résident (généré)	\N
283be7a6-bab8-4eca-8e9e-7fded77f5915	INC-2026-0007	Intrusion suspecte	Haute	Nouveau	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment B	2026-11-12 06:52:48.787517+00	\N	Personne non identifiée près du portail (donnée générée).	Gardien (généré)	\N
5aacbc21-3983-4b2f-9252-86b63f779231	INC-2026-0008	Intrusion suspecte	Haute	En cours	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Entrée principale	2026-12-07 18:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Véhicule stationné devant l'accès pompiers (donnée générée).	Résident (généré)	\N
00256c0d-8fc1-41ca-a302-73b6ccc5a8dc	INC-2026-0009	Accès / portail	Basse	Nouveau	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Bâtiment B	2026-11-29 17:52:48.787517+00	\N	Trace de vandalisme sur une place visiteurs (donnée générée).	Résident (généré)	\N
0265c023-51db-40db-8c75-7b8be68fd989	INC-2026-0010	Accès / portail	Moyenne	En cours	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Parking	2026-12-06 09:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Personne non identifiée près du portail (donnée générée).	Gardien (généré)	\N
93cb1087-2a5a-4005-88f6-d1d8b2152b23	INC-2026-0011	Éclairage défaillant	Critique	Nouveau	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment A	2026-11-23 17:52:48.787517+00	\N	Personne non identifiée près du portail (donnée générée).	Agent parking (généré)	\N
fc1dd943-52e2-48f8-8127-363ff0bfdf5c	INC-2026-0012	Stationnement gênant	Basse	Nouveau	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Local poubelles	2026-12-01 02:52:48.787517+00	\N	Néon clignotant au niveau -1 (donnée générée).	Résident (généré)	\N
db9afd4d-0588-4dd5-a939-eb5289c3051e	INC-2026-0013	Nuisance sonore	Basse	En cours	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Parking	2026-12-07 22:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Deux lampadaires éteints près de l'aire de jeux (donnée générée).	Agent parking (généré)	\N
19417eaf-eb3b-4746-8d5b-1096cd6b4a6c	INC-2026-0014	Nuisance sonore	Basse	Clos	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Espaces verts	2026-11-15 16:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Deux lampadaires éteints près de l'aire de jeux (donnée générée).	Gardien (généré)	\N
0e9fdb70-e0cf-478a-a97d-0477baa33215	INC-2026-0015	Propreté	Haute	Qualifié	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment B	2026-11-11 17:52:48.787517+00	\N	Néon clignotant au niveau -1 (donnée générée).	Résident (généré)	\N
d5807be3-e177-4a6f-91c7-788629910bf3	INC-2026-0016	Nuisance sonore	Moyenne	En cours	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Espaces verts	2026-12-07 05:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Vitre fissurée au niveau du hall (donnée générée).	Résident (généré)	\N
928096aa-0780-4596-a55e-ac20167e8895	INC-2026-0017	Propreté	Haute	Qualifié	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Espaces verts	2026-11-17 04:52:48.787517+00	\N	Trace de vandalisme sur une place visiteurs (donnée générée).	Résident (généré)	\N
d7a6fbc0-01bb-4130-970d-86626ca7a63e	INC-2026-0018	Stationnement gênant	Moyenne	Clos	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment A	2026-12-05 10:52:48.787517+00	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Vitre fissurée au niveau du hall (donnée générée).	Agent parking (généré)	\N
3179f5d1-84ea-4a31-bfed-d697c952b8a0	INC-2026-0019	Propreté	Critique	Qualifié	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment A	2026-12-06 10:52:48.787517+00	\N	Portail bloqué en position ouverte (donnée générée).	Résident (généré)	\N
43e082d8-e373-40bb-a2cf-dd4e6e3e83c5	INC-2026-0020	Nuisance sonore	Critique	En cours	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Espaces verts	2026-11-21 12:52:48.787517+00	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	Portail bloqué en position ouverte (donnée générée).	Résident (généré)	\N
32bfca7e-8542-4390-9f8c-59a9667acc46	INC-2026-0021	Stationnement gênant	Haute	En cours	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment A	2026-12-04 22:52:48.787517+00	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Portail bloqué en position ouverte (donnée générée).	Gardien (généré)	\N
0692e653-e36f-4be3-85ce-b35c31e9cef9	INC-2026-0022	Accès / portail	Moyenne	Clos	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Parking	2026-11-30 06:52:48.787517+00	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	Personne non identifiée près du portail (donnée générée).	Résident (généré)	\N
144a5764-dc70-40d8-bc83-6e472dff4233	INC-2026-0023	Accès / portail	Critique	Clos	0ffb250f-4349-4c3d-8d44-83cd7381b177	Parking	2026-12-08 17:52:48.787517+00	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Véhicule stationné devant l'accès pompiers (donnée générée).	Gardien (généré)	\N
b72e34e3-ccb1-472d-80b0-302c35798246	INC-2026-0024	Éclairage défaillant	Critique	Affecté	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Local poubelles	2026-11-28 11:52:48.787517+00	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	Trace de vandalisme sur une place visiteurs (donnée générée).	Gardien (généré)	\N
e07818b6-cb51-4b2b-a083-30c37da0b163	INC-2026-0025	Stationnement gênant	Critique	Nouveau	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Bâtiment A	2026-12-08 17:52:48.787517+00	\N	Néon clignotant au niveau -1 (donnée générée).	Gardien (généré)	\N
4d7ef952-1832-43ae-b54a-fda4c9eca83d	INC-2026-0026	Éclairage défaillant	Basse	Nouveau	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Local poubelles	2026-12-02 06:52:48.787517+00	\N	Personne non identifiée près du portail (donnée générée).	Résident (généré)	\N
a693148d-c1bb-4c49-a08f-611d18f3a042	INC-2026-0027	Intrusion suspecte	Basse	Clos	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Local poubelles	2026-11-24 20:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Néon clignotant au niveau -1 (donnée générée).	Agent parking (généré)	\N
ac62e8d8-526e-462f-b011-e56bd3295649	INC-2026-0028	Nuisance sonore	Moyenne	Qualifié	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Parking	2026-11-27 18:52:48.787517+00	\N	Personne non identifiée près du portail (donnée générée).	Agent parking (généré)	\N
db301070-f04e-4765-89e9-9a5a45347407	INC-2026-0029	Accès / portail	Basse	En cours	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Bâtiment A	2026-11-16 23:52:48.787517+00	acc8a7e5-28e2-40f9-ad42-d800a1174741	Vitre fissurée au niveau du hall (donnée générée).	Résident (généré)	\N
5e0cc93a-8147-4cfc-ae2b-863ed7e33695	INC-2026-0030	Propreté	Basse	Affecté	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment A	2026-12-03 03:52:48.787517+00	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Trace de vandalisme sur une place visiteurs (donnée générée).	Agent parking (généré)	\N
02bfdf34-9f66-49c7-ae52-dc23b687bee5	INC-2026-0031	Stationnement gênant	Basse	En cours	0ffb250f-4349-4c3d-8d44-83cd7381b177	Parking	2026-12-04 02:52:48.787517+00	3dfb9247-b198-4823-8a48-0a079f5b21d3	Bruit répété signalé en soirée (donnée générée).	Agent parking (généré)	\N
0bc56ed5-ebfa-480c-9558-5878ad1c711e	INC-2026-0032	Dégradation	Moyenne	Vérifié	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Local poubelles	2026-11-23 07:52:48.787517+00	acc8a7e5-28e2-40f9-ad42-d800a1174741	Portail bloqué en position ouverte (donnée générée).	Résident (généré)	\N
f66247ee-9ceb-4bbc-8dec-4be11e06f770	INC-2026-0033	Intrusion suspecte	Moyenne	Nouveau	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bâtiment B	2026-12-05 04:52:48.787517+00	\N	Trace de vandalisme sur une place visiteurs (donnée générée).	Agent parking (généré)	\N
5093fb52-0ef2-4e60-abc7-02f0d4aa40f9	INC-2026-0034	Intrusion suspecte	Critique	Rejeté	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Parking	2026-11-18 20:52:48.787517+00	\N	Bruit répété signalé en soirée (donnée générée).	Gardien (généré)	\N
05326e6b-a53b-46b5-94cd-277b153ddf6f	INC-2026-0035	Dégradation	Haute	Vérifié	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Bâtiment B	2026-11-13 15:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Deux lampadaires éteints près de l'aire de jeux (donnée générée).	Agent parking (généré)	\N
623afe50-f4ff-4804-b10a-95c222226857	INC-2026-0036	Dégradation	Critique	Clos	0ffb250f-4349-4c3d-8d44-83cd7381b177	Local poubelles	2026-12-03 22:52:48.787517+00	3dfb9247-b198-4823-8a48-0a079f5b21d3	Conteneurs débordants devant le local (donnée générée).	Agent parking (généré)	\N
565a8051-4490-4271-b543-aa0c1901b606	INC-2026-0037	Accès / portail	Basse	Affecté	0ffb250f-4349-4c3d-8d44-83cd7381b177	Espaces verts	2026-11-23 18:52:48.787517+00	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Personne non identifiée près du portail (donnée générée).	Gardien (généré)	\N
5bfa5260-3087-410b-8bec-5b2078ac02dd	INC-2026-0038	Dégradation	Haute	Vérifié	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Bâtiment B	2026-11-19 13:52:48.787517+00	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	Bruit répété signalé en soirée (donnée générée).	Résident (généré)	\N
2db04627-69ee-4cb6-8c20-c7765b33ad67	INC-2026-0039	Nuisance sonore	Basse	Clos	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Entrée principale	2026-11-23 13:52:48.787517+00	58becea4-ea19-40fd-a12f-26de1c2b9711	Personne non identifiée près du portail (donnée générée).	Résident (généré)	\N
8811da5a-5b9b-4d32-baed-112818b6c7e9	INC-2026-0040	Accès / portail	Critique	Qualifié	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Bâtiment A	2026-11-25 23:52:48.787517+00	\N	Personne non identifiée près du portail (donnée générée).	Gardien (généré)	\N
\.


--
-- Data for Name: missions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.missions (id, code, title, agent_id, site_id, starts_at, ends_at, status, source) FROM stdin;
0d3cca1d-dddc-4919-8bd0-cdcf45c51e92	MIS-401	Vérification du local poubelles	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 11:00:00+00	2026-12-10 13:00:00+00	Planifiée	manager
7e61e1d1-8fbd-4e1e-933a-b150dff0e7c7	MIS-402	Contrôle du stationnement	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 09:00:00+00	2026-12-10 12:00:00+00	Planifiée	manager
20e58d28-1b20-46f8-9580-0bb10fcd4441	MIS-403	Ronde des espaces verts	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-10 17:00:00+00	2026-12-10 20:00:00+00	Planifiée	manager
ff3173a3-6f35-4816-9a1b-bf16caf9dd57	MIS-404	Contrôle des accès visiteurs	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-10 17:00:00+00	2026-12-10 19:00:00+00	Terminée	manager
855eb291-717e-4e50-b62c-e6efe5795021	MIS-405	Vérification de l'éclairage	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-10 15:00:00+00	2026-12-10 16:00:00+00	Terminée	manager
1d3f04e2-7b45-477c-820d-732e38c28deb	MIS-406	Vérification de l'éclairage	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 09:00:00+00	2026-12-10 10:00:00+00	Planifiée	manager
d38c2c58-d27e-44d8-bae7-40c6881a5047	MIS-407	Vérification de l'éclairage	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-10 08:00:00+00	2026-12-10 09:00:00+00	Annulée	manager
7ef1b53b-5826-452e-9359-861b24247d28	MIS-408	Vérification du local poubelles	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-10 10:00:00+00	2026-12-10 11:00:00+00	En cours	manager
5dcf0a4a-7e87-490c-af03-5da9c01e4c51	MIS-409	Contrôle du stationnement	acc8a7e5-28e2-40f9-ad42-d800a1174741	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 07:00:00+00	2026-12-10 10:00:00+00	Planifiée	manager
37a646e9-c4e7-410b-9c6b-ee328e5f84bf	MIS-410	Vérification de l'éclairage	acc8a7e5-28e2-40f9-ad42-d800a1174741	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 13:00:00+00	2026-12-10 14:00:00+00	Annulée	manager
d084f3a2-c5c8-4023-af34-f1ee48a86f59	MIS-411	Contrôle des accès visiteurs	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 19:00:00+00	2026-12-10 20:00:00+00	Terminée	manager
8d38e9bd-ce2d-40ac-a0e3-f6015a014181	MIS-412	Contrôle du stationnement	acc8a7e5-28e2-40f9-ad42-d800a1174741	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 13:00:00+00	2026-12-10 16:00:00+00	En cours	manager
bd4e5f5c-7e2a-462e-9813-3c2c78345517	MIS-413	Ronde de sécurité des bâtiments	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-10 08:00:00+00	2026-12-10 11:00:00+00	Terminée	manager
1a2423cd-0603-42be-b6a0-2f643f397335	MIS-414	Contrôle du stationnement	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-10 09:00:00+00	2026-12-10 12:00:00+00	Terminée	manager
7e05dd95-4fd9-4176-9955-4b6a28a4fa9c	MIS-415	Ronde des espaces verts	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-10 15:00:00+00	2026-12-10 16:00:00+00	Terminée	manager
348d80fd-99f3-4ac5-ad5a-ca6ee3a94521	MIS-416	Contrôle des accès visiteurs	acc8a7e5-28e2-40f9-ad42-d800a1174741	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10 13:00:00+00	2026-12-10 15:00:00+00	Terminée	manager
\.


--
-- Data for Name: parking_zones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.parking_zones (id, code, name, site_id, level) FROM stdin;
c7cd91d1-d886-45bc-9fea-6871319d4249	A	Zone A — Sous-sol	0ffb250f-4349-4c3d-8d44-83cd7381b177	Sous-sol
b9597f7d-44b3-407c-813d-50f8001571c1	B	Zone B — Extérieur	0ffb250f-4349-4c3d-8d44-83cd7381b177	Extérieur
e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C	Zone C — Cour	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Cour
c87df059-f241-4eb8-a26c-af050ed4af7e	D	Zone D — Visiteurs	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Extérieur
\.


--
-- Data for Name: place_changes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.place_changes (id, place_id, from_state, to_state, author_user_id, author_label, at, reason) FROM stdin;
fe4873e3-c114-49f2-bb47-7061b03cf983	67d4f2b4-3b79-44ac-9afa-05268335e5c7	Indisponible	Occupée	\N	Gestionnaire (généré)	2026-11-24 14:52:48.787517+00	Travaux de maintenance
2b2ec7b3-8006-414b-9e5c-1942516b053b	6aaa844a-b10b-4fe2-867b-2b726798c8af	Libre	Occupée	\N	Gestionnaire (généré)	2026-11-22 01:52:48.787517+00	\N
ba54b927-c471-4756-8257-2ea0a7cfc59d	0bee22dd-e97a-47f2-8208-7bfd8c9b134c	Libre	Indisponible	\N	Agent parking (généré)	2026-12-04 04:52:48.787517+00	Place réservée à un prestataire
f6ccd5e3-28f4-4e47-a134-aa8213a9981c	bfc502c7-cfe5-4dee-8140-88d505f3e87d	Libre	Indisponible	\N	Gestionnaire (généré)	2026-12-08 07:52:48.787517+00	\N
017ea3c2-c67e-4430-8efe-4d44cd8f47af	057ee189-e1e8-4a3c-998b-e3cdb789039f	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-12-01 23:52:48.787517+00	\N
b7b90b47-1691-4498-89f2-6dd7fc8d4277	68fa1482-a031-489e-b665-358712caa552	Libre	Occupée	\N	Agent parking (généré)	2026-12-02 15:52:48.787517+00	Fuite d'eau signalée
967e08f8-62c8-44b5-83e6-48d734d03c8a	eb9e30a5-9fa4-41d4-b769-e91c4cc6c9ef	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-11-20 21:52:48.787517+00	\N
3e8ae9b9-15b9-4209-b8e1-f2b03ccec0ca	a5048a18-3fce-44d0-a24f-eb816d7cd354	Libre	Occupée	\N	Gestionnaire (généré)	2026-11-22 23:52:48.787517+00	Place réservée à un prestataire
cf546555-fb2b-444f-ad46-0a95f0df0776	057ee189-e1e8-4a3c-998b-e3cdb789039f	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-12-03 17:52:48.787517+00	Place réservée à un prestataire
f1fb5f87-0224-417c-92ee-d1a3081e7f12	d8b77473-3bb7-4587-a838-ecd60d03a5b4	Occupée	Libre	\N	Agent parking (généré)	2026-11-28 15:52:48.787517+00	Place réservée à un prestataire
d125b2ab-807b-4f78-b420-830025368be8	5a6305d6-7943-4a18-8c9e-4068ec9e6c2d	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-12-02 14:52:48.787517+00	\N
ea45d2dd-86e7-4b24-8b7c-9c2455e4892f	057ee189-e1e8-4a3c-998b-e3cdb789039f	Occupée	Libre	\N	Agent parking (généré)	2026-11-30 02:52:48.787517+00	\N
4287b379-e1c7-4078-a991-c41b1ce60957	b5e4f559-17b1-4607-8f40-214c077076a2	Libre	Occupée	\N	Agent parking (généré)	2026-11-29 14:52:48.787517+00	\N
63467f6d-2932-4308-975d-fe9af8dbed15	9a19d4a2-b5c8-4dc8-ad13-df4baf031cae	Indisponible	Libre	\N	Gestionnaire (généré)	2026-11-22 06:52:48.787517+00	\N
5466886c-91b8-486a-a00c-b5492bf8ecba	057ee189-e1e8-4a3c-998b-e3cdb789039f	Libre	Occupée	\N	Gestionnaire (généré)	2026-12-03 14:52:48.787517+00	\N
34e1f75e-5271-4f99-856d-6504e2dd273b	dc67d89a-59d5-4e0c-9953-4b0d4ef39cb0	Indisponible	Libre	\N	Gestionnaire (généré)	2026-11-22 15:52:48.787517+00	\N
7b629b8b-aa37-4551-96ba-b2d312f83c5e	68a0aeea-a8e0-4d29-a237-c811208a0ba3	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-11-22 05:52:48.787517+00	Marquage au sol en cours
cb41f8f5-9945-447c-b321-737fa83f8468	44aeb1dc-43e3-43de-874c-20a8be3a6a39	Indisponible	Occupée	\N	Agent parking (généré)	2026-11-24 21:52:48.787517+00	Marquage au sol en cours
77fac609-c054-46b2-a945-45e44fa3090a	3c2d32d1-9fc2-45e8-aef2-576623eccc92	Occupée	Libre	\N	Gestionnaire (généré)	2026-11-21 13:52:48.787517+00	Travaux de maintenance
19578bd6-57cb-4fe5-973d-c65fa23d5b7f	620450b3-ae16-4189-bd4f-a6fb0c2cc063	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-12-01 15:52:48.787517+00	Place réservée à un prestataire
f487b4cb-e57a-4e9b-b76b-f6c52f0508f9	da226b7d-6d0a-4ed1-b423-731bfcb43c8f	Indisponible	Libre	\N	Agent parking (généré)	2026-12-07 02:52:48.787517+00	Place réservée à un prestataire
8f7fe070-d6aa-4fa0-abfd-51766a88bcdb	44aeb1dc-43e3-43de-874c-20a8be3a6a39	Occupée	Libre	\N	Agent parking (généré)	2026-11-30 23:52:48.787517+00	\N
067986e4-b09e-455d-bd53-64b8d06518b2	d8b77473-3bb7-4587-a838-ecd60d03a5b4	Occupée	Libre	\N	Gestionnaire (généré)	2026-11-21 14:52:48.787517+00	Fuite d'eau signalée
49cf55ee-21f4-4ab3-9683-fd4f2ec498cb	eb9e30a5-9fa4-41d4-b769-e91c4cc6c9ef	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-11-27 04:52:48.787517+00	\N
5ea92c25-a753-4351-a904-2fe358a4dd79	aa820906-fde4-470f-95f3-61b09937bf0c	Occupée	Indisponible	\N	Agent parking (généré)	2026-12-02 15:52:48.787517+00	\N
96c380b0-0536-4256-a797-ee9a19b0d771	3c2d32d1-9fc2-45e8-aef2-576623eccc92	Libre	Occupée	\N	Gestionnaire (généré)	2026-11-28 13:52:48.787517+00	Travaux de maintenance
e7d283e2-80f5-4ecc-8018-f9510e19f55a	9ed374d4-3a13-4051-aa4a-14b4007994d2	Indisponible	Occupée	\N	Gestionnaire (généré)	2026-12-10 15:52:48.787517+00	Marquage au sol en cours
5ebe08df-1faf-4cfb-96ea-b71cc6b45a79	aa812924-dd05-483a-bc61-de06d3157166	Occupée	Libre	\N	Gestionnaire (généré)	2026-12-06 03:52:48.787517+00	\N
2c822f88-f238-431b-ae2d-c6b500250349	aa820906-fde4-470f-95f3-61b09937bf0c	Indisponible	Libre	\N	Agent parking (généré)	2026-11-21 13:52:48.787517+00	\N
081259db-14f5-46bf-af60-ce7306c994a0	5a6305d6-7943-4a18-8c9e-4068ec9e6c2d	Occupée	Indisponible	\N	Agent parking (généré)	2026-11-28 11:52:48.787517+00	Fuite d'eau signalée
4fab6a06-fa8b-44f3-bbf0-1d92585b5400	bfc502c7-cfe5-4dee-8140-88d505f3e87d	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-12-07 02:52:48.787517+00	Travaux de maintenance
fe20400d-eca5-4bca-92c1-f09968205189	64c8bb44-1e47-4552-8a1a-59b4bc36e049	Indisponible	Occupée	\N	Agent parking (généré)	2026-12-05 08:52:48.787517+00	\N
77bc7da0-287f-4a9f-8b51-21ceb6dc6115	68fa1482-a031-489e-b665-358712caa552	Occupée	Indisponible	\N	Agent parking (généré)	2026-11-30 20:52:48.787517+00	\N
0f98767d-2f86-4db1-8653-6d0bca1396ec	057ee189-e1e8-4a3c-998b-e3cdb789039f	Libre	Occupée	\N	Gestionnaire (généré)	2026-12-08 21:52:48.787517+00	\N
0f9d3c9d-1752-4945-aeb9-70a7264fa53a	9a19d4a2-b5c8-4dc8-ad13-df4baf031cae	Occupée	Libre	\N	Gestionnaire (généré)	2026-12-02 23:52:48.787517+00	\N
ac267183-e723-49f4-8961-def9e6d4a181	aa820906-fde4-470f-95f3-61b09937bf0c	Indisponible	Occupée	\N	Gestionnaire (généré)	2026-12-08 12:52:48.787517+00	\N
91bcf87e-cbcb-48b7-9ba2-0c13707bd32f	68fa1482-a031-489e-b665-358712caa552	Libre	Occupée	\N	Agent parking (généré)	2026-11-27 00:52:48.787517+00	Place réservée à un prestataire
3b6d5525-a0c8-4ff9-91d8-edb28dae727f	70fbe5d8-098d-4312-ab85-9ad1378fb6cb	Indisponible	Occupée	\N	Agent parking (généré)	2026-12-07 20:52:48.787517+00	Marquage au sol en cours
fec0df42-39cf-4a45-924f-1184c8a6e432	70fbe5d8-098d-4312-ab85-9ad1378fb6cb	Occupée	Libre	\N	Agent parking (généré)	2026-12-05 19:52:48.787517+00	\N
934990ae-364d-4f92-a313-2874379bc736	7f935c7c-f5a0-4640-974f-36df9f670e76	Occupée	Indisponible	\N	Gestionnaire (généré)	2026-11-26 12:52:48.787517+00	\N
\.


--
-- Data for Name: places; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.places (id, zone_id, code, state, updated_at) FROM stdin;
9ed374d4-3a13-4051-aa4a-14b4007994d2	c7cd91d1-d886-45bc-9fea-6871319d4249	A-02	Occupée	2026-12-10 20:52:48.674899+00
5a6305d6-7943-4a18-8c9e-4068ec9e6c2d	c7cd91d1-d886-45bc-9fea-6871319d4249	A-03	Libre	2026-12-10 20:52:48.674903+00
7f935c7c-f5a0-4640-974f-36df9f670e76	c7cd91d1-d886-45bc-9fea-6871319d4249	A-09	Occupée	2026-12-10 20:52:48.674923+00
057ee189-e1e8-4a3c-998b-e3cdb789039f	c7cd91d1-d886-45bc-9fea-6871319d4249	A-10	Libre	2026-12-10 20:52:48.674926+00
348a503e-628e-4c6d-93be-05e5cc28a797	c7cd91d1-d886-45bc-9fea-6871319d4249	A-11	Occupée	2026-12-10 20:52:48.67493+00
0bf61856-3aa8-4139-a76b-a795741c2bd7	b9597f7d-44b3-407c-813d-50f8001571c1	B-01	Libre	2026-12-10 20:52:48.674936+00
44aeb1dc-43e3-43de-874c-20a8be3a6a39	b9597f7d-44b3-407c-813d-50f8001571c1	B-04	Libre	2026-12-10 20:52:48.674946+00
e6fcad9c-511e-4cf7-b9cd-f3acb619006a	b9597f7d-44b3-407c-813d-50f8001571c1	B-07	Libre	2026-12-10 20:52:48.674958+00
8e14a8f5-eabc-4c47-ad0b-d8cb4ae87bd4	b9597f7d-44b3-407c-813d-50f8001571c1	B-09	Occupée	2026-12-10 20:52:48.674964+00
b5e4f559-17b1-4607-8f40-214c077076a2	b9597f7d-44b3-407c-813d-50f8001571c1	B-10	Libre	2026-12-10 20:52:48.67497+00
37bd16e3-a7f4-4929-8175-2a1bfe76f189	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-01	Occupée	2026-12-10 20:52:48.674973+00
f7a94613-714a-4083-957d-405bc7891613	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-06	Libre	2026-12-10 20:52:48.674988+00
aa812924-dd05-483a-bc61-de06d3157166	c87df059-f241-4eb8-a26c-af050ed4af7e	D-02	Libre	2026-12-10 20:52:48.675+00
6aaa844a-b10b-4fe2-867b-2b726798c8af	c87df059-f241-4eb8-a26c-af050ed4af7e	D-06	Libre	2026-12-10 20:52:48.675013+00
cdb8e19e-1e73-484d-85fe-4402869517f3	c87df059-f241-4eb8-a26c-af050ed4af7e	D-08	Libre	2026-12-10 20:52:48.67502+00
063f1df4-58d0-4793-9778-351cb03335f1	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-03	Indisponible	2026-12-10 20:52:48.674979+00
0bee22dd-e97a-47f2-8208-7bfd8c9b134c	c7cd91d1-d886-45bc-9fea-6871319d4249	A-08	Libre	2026-12-10 20:52:48.67492+00
3c2d32d1-9fc2-45e8-aef2-576623eccc92	c7cd91d1-d886-45bc-9fea-6871319d4249	A-07	Libre	2026-12-10 20:52:48.674917+00
473a38e3-f1ab-45f2-a394-526b9eafce0f	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-07	Libre	2026-12-10 20:52:48.674991+00
53bbb5df-d5e1-4999-8225-7de9186b5dd9	c87df059-f241-4eb8-a26c-af050ed4af7e	D-03	Libre	2026-12-10 20:52:48.675003+00
620450b3-ae16-4189-bd4f-a6fb0c2cc063	c7cd91d1-d886-45bc-9fea-6871319d4249	A-04	Indisponible	2026-12-10 20:52:48.674906+00
64c8bb44-1e47-4552-8a1a-59b4bc36e049	c87df059-f241-4eb8-a26c-af050ed4af7e	D-04	Indisponible	2026-12-10 20:52:48.675007+00
67d4f2b4-3b79-44ac-9afa-05268335e5c7	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-02	Libre	2026-12-10 20:52:48.674976+00
68a0aeea-a8e0-4d29-a237-c811208a0ba3	c87df059-f241-4eb8-a26c-af050ed4af7e	D-05	Occupée	2026-12-10 20:52:48.67501+00
68fa1482-a031-489e-b665-358712caa552	c87df059-f241-4eb8-a26c-af050ed4af7e	D-01	Indisponible	2026-12-10 20:52:48.674997+00
70fbe5d8-098d-4312-ab85-9ad1378fb6cb	b9597f7d-44b3-407c-813d-50f8001571c1	B-08	Occupée	2026-12-10 20:52:48.674961+00
9a19d4a2-b5c8-4dc8-ad13-df4baf031cae	c7cd91d1-d886-45bc-9fea-6871319d4249	A-01	Indisponible	2026-12-10 20:52:48.674891+00
a5048a18-3fce-44d0-a24f-eb816d7cd354	b9597f7d-44b3-407c-813d-50f8001571c1	B-06	Libre	2026-12-10 20:52:48.674954+00
aa820906-fde4-470f-95f3-61b09937bf0c	b9597f7d-44b3-407c-813d-50f8001571c1	B-05	Libre	2026-12-10 20:52:48.674949+00
b9eba4c5-43dc-42f6-a75c-b648b21bf00c	b9597f7d-44b3-407c-813d-50f8001571c1	B-02	Libre	2026-12-10 20:52:48.674939+00
bfc502c7-cfe5-4dee-8140-88d505f3e87d	c7cd91d1-d886-45bc-9fea-6871319d4249	A-06	Occupée	2026-12-10 20:52:48.674913+00
d1023af6-bca5-4305-a391-02e261031b94	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-05	Libre	2026-12-10 20:52:48.674985+00
d8b77473-3bb7-4587-a838-ecd60d03a5b4	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-08	Libre	2026-12-10 20:52:48.674994+00
da226b7d-6d0a-4ed1-b423-731bfcb43c8f	c87df059-f241-4eb8-a26c-af050ed4af7e	D-07	Libre	2026-12-10 20:52:48.675016+00
dc67d89a-59d5-4e0c-9953-4b0d4ef39cb0	e7d2e335-ee6a-40eb-8e89-91f9e8309c11	C-04	Occupée	2026-12-10 20:52:48.674982+00
e990e6fe-5ebe-41bb-959b-14a4a8296f36	c7cd91d1-d886-45bc-9fea-6871319d4249	A-12	Indisponible	2026-12-10 20:52:48.674933+00
eb9e30a5-9fa4-41d4-b769-e91c4cc6c9ef	c7cd91d1-d886-45bc-9fea-6871319d4249	A-05	Indisponible	2026-12-10 20:52:48.67491+00
f1f6efbf-e16b-40c9-90f0-a8372cd551fe	b9597f7d-44b3-407c-813d-50f8001571c1	B-03	Occupée	2026-12-10 20:52:48.674942+00
\.


--
-- Data for Name: pointages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pointages (id, agent_id, type, at, source) FROM stdin;
7c9af5d4-2079-401a-971e-b20f576301d6	acc8a7e5-28e2-40f9-ad42-d800a1174741	Entrée	2026-12-10 07:00:00+00	qr
1b2afbdc-709f-412d-ad27-5525b470dcf3	58becea4-ea19-40fd-a12f-26de1c2b9711	Entrée	2026-12-10 05:05:00+00	qr
b5afba3c-8c0a-4c3e-bf5d-6c56b68ed8f2	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Entrée	2026-12-10 07:00:00+00	qr
36565009-3dd1-41e1-9286-7e05c801f25b	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Sortie	2026-12-10 14:05:00+00	qr
8dace5ea-a13f-4a65-ad9f-3cd087c43d3b	58becea4-ea19-40fd-a12f-26de1c2b9711	Sortie	2026-12-10 13:05:00+00	qr
c17d97d9-9fa6-4f2d-8475-61832a843f8e	3dfb9247-b198-4823-8a48-0a079f5b21d3	Entrée	2026-12-10 08:30:00+00	qr
7ae22730-30f4-48cf-b0b4-21223883c02c	58becea4-ea19-40fd-a12f-26de1c2b9711	Entrée	2026-12-10 08:15:00+00	qr
1a0d7484-e8a1-44fa-8d8b-5e142faebeb6	3dfb9247-b198-4823-8a48-0a079f5b21d3	Sortie	2026-12-10 14:15:00+00	qr
262e1cce-870b-4cb4-8305-9a1703731d14	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	Entrée	2026-12-10 08:00:00+00	qr
dd27e535-1428-4cb7-8032-0f371edbbc11	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Entrée	2026-12-10 07:05:00+00	qr
010ac6db-9632-44fc-af6b-f273e59d4164	acc8a7e5-28e2-40f9-ad42-d800a1174741	Sortie	2026-12-10 13:05:00+00	qr
3b07fd4d-58eb-4742-8205-c6dea0688729	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	Sortie	2026-12-10 15:05:00+00	qr
1f69593a-e227-4a83-86c2-ae318cc6c0d6	3dfb9247-b198-4823-8a48-0a079f5b21d3	Entrée	2026-12-10 05:05:00+00	qr
a8534442-96eb-42c6-ac44-75e69bd2b080	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	Sortie	2026-12-10 17:15:00+00	qr
6fad4497-3690-417a-9a68-1ff82a0fcd0c	acc8a7e5-28e2-40f9-ad42-d800a1174741	Entrée	2026-12-10 05:30:00+00	qr
390d1f57-c4b9-4d19-855a-dab6a19da950	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	Entrée	2026-12-10 08:15:00+00	qr
8eaed9ea-6048-404e-8e23-9a3ec9793ae0	58becea4-ea19-40fd-a12f-26de1c2b9711	Sortie	2026-12-10 17:30:00+00	qr
761b8a12-7c9d-4844-bf0c-c95d8b104470	acc8a7e5-28e2-40f9-ad42-d800a1174741	Sortie	2026-12-10 13:00:00+00	qr
47136f7f-f9db-417f-9358-8924588de2d5	acc8a7e5-28e2-40f9-ad42-d800a1174741	Entrée	2026-12-10 07:15:00+00	qr
e6f2cc09-0e77-468f-9c2e-89d8566bedee	3dfb9247-b198-4823-8a48-0a079f5b21d3	Sortie	2026-12-10 13:05:00+00	qr
\.


--
-- Data for Name: resident_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.resident_requests (id, resident_id, type, status, created_at, decided_at, decided_by, comment) FROM stdin;
8fdb1899-1124-4e56-ac55-8d53886240eb	f300e37e-3594-4911-9caa-1000c6c04ffd	Mise à jour du logement	En attente	2026-11-13 16:52:48.787517+00	\N	\N	\N
79944784-9905-4d4c-b284-d028c6d20c6d	8893ed2f-5d92-440d-813f-174aa3984d8c	Accès visiteur ponctuel	En attente	2026-12-01 20:52:48.787517+00	\N	\N	\N
6647469a-7149-4892-b283-a59954d994b9	f684f819-1f0b-4044-9a2f-0fa90daa9d97	Blocage de carte (perte)	En attente	2026-11-14 19:52:48.787517+00	\N	\N	\N
87fe99ee-24fd-4986-b3ac-8274a8e845c8	f684f819-1f0b-4044-9a2f-0fa90daa9d97	Renouvellement de carte	En attente	2026-12-03 19:52:48.787517+00	\N	\N	\N
e0a220c8-5ad0-45ed-9652-089996c76ce4	e4a8bdec-551d-4899-9e10-fca4442d0c08	Renouvellement de carte	En attente	2026-11-11 13:52:48.787517+00	\N	\N	\N
72fc1e65-93e9-4df1-b121-30494bd32fcd	8893ed2f-5d92-440d-813f-174aa3984d8c	Blocage de carte (perte)	Refusée	2026-12-01 00:52:48.787517+00	2026-12-01 02:52:48.787517+00	Gestionnaire (généré)	Carte déclarée perdue (généré)
2ac41402-cdb0-427d-8e72-5e8ba90f062a	bdb1fae0-116d-46e1-9cd9-585adae9090a	Renouvellement de carte	En attente	2026-11-16 14:52:48.787517+00	\N	\N	\N
f87b85d1-c006-4fc2-b428-d166901905c3	e5fcfcd9-8f7f-4f6b-8688-1aca3c458ce7	Mise à jour du logement	En attente	2026-11-23 21:52:48.787517+00	\N	\N	\N
1b672dfa-9c42-468c-92f3-640ab8e25aa2	f684f819-1f0b-4044-9a2f-0fa90daa9d97	Accès visiteur ponctuel	Acceptée	2026-12-04 20:52:48.787517+00	2026-12-05 04:52:48.787517+00	Gestionnaire (généré)	\N
8a8825a2-d319-423a-9cff-beb354eaec8c	e5fcfcd9-8f7f-4f6b-8688-1aca3c458ce7	Accès visiteur ponctuel	Acceptée	2026-11-15 20:52:48.787517+00	2026-11-16 10:52:48.787517+00	Gestionnaire (généré)	\N
028d68e3-c12b-44d9-8a8f-ceea8b3a63a7	0b9a7ca4-e6e3-48d9-8f25-c157c55e9677	Renouvellement de carte	En attente	2026-12-04 21:52:48.787517+00	\N	\N	\N
05f8aff6-842f-4b41-92df-c220302ba84f	fbb6cc65-fcc5-469e-89ef-fa474eaffc05	Blocage de carte (perte)	Acceptée	2026-12-06 02:52:48.787517+00	2026-12-06 07:52:48.787517+00	Gestionnaire (généré)	\N
1fba7630-9b88-4c0d-8a8f-2d525f78a694	f684f819-1f0b-4044-9a2f-0fa90daa9d97	Mise à jour du logement	En attente	2026-11-15 08:52:48.787517+00	\N	\N	\N
fa71e237-af88-43b1-ad35-d3d3758d018c	f300e37e-3594-4911-9caa-1000c6c04ffd	Mise à jour du logement	En attente	2026-11-18 05:52:48.787517+00	\N	\N	\N
15f0e168-0b87-44e7-bd27-879827357ea0	1e26157c-e770-485c-9d59-3fbd36ba3c0d	Blocage de carte (perte)	Refusée	2026-11-11 18:52:48.787517+00	2026-11-11 22:52:48.787517+00	Gestionnaire (généré)	Mise à jour après déménagement (généré)
f3502b79-2be2-4ec8-a31f-657b9d1eb9dd	fbb6cc65-fcc5-469e-89ef-fa474eaffc05	Accès visiteur ponctuel	Acceptée	2026-12-06 00:52:48.787517+00	2026-12-06 10:52:48.787517+00	Gestionnaire (généré)	\N
a66a800c-e1d2-49c2-af5e-bdedc8981deb	bdb1fae0-116d-46e1-9cd9-585adae9090a	Blocage de carte (perte)	En attente	2026-11-29 13:52:48.787517+00	\N	\N	\N
1979caaf-6285-4c24-874f-f4ca0983d9bc	fbb6cc65-fcc5-469e-89ef-fa474eaffc05	Blocage de carte (perte)	Acceptée	2026-11-14 02:52:48.787517+00	2026-11-14 12:52:48.787517+00	Gestionnaire (généré)	\N
\.


--
-- Data for Name: residents; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.residents (id, code, full_name, site_id, unit_label, user_id, card_number, card_status) FROM stdin;
46f99e88-21d2-411a-ad4f-dc24905fa684	RES-001	Résident Aléatoire 01	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Bât. A – Apt 02	4d00e61f-ab3c-49f8-acc0-910ae3778a0e	CARTE-R-5506	Active
f300e37e-3594-4911-9caa-1000c6c04ffd	RES-002	Résident Aléatoire 02	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bât. A – Apt 35	\N	CARTE-R-2424	Active
acdb0a93-3bd7-4cc8-80f9-88596e04d094	RES-003	Résident Aléatoire 03	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bât. A – Apt 06	\N	CARTE-R-4582	Active
fa669eb7-1ff4-4e17-82c3-a6abb8b15935	RES-004	Résident Aléatoire 04	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Bât. A – Apt 36	\N	CARTE-R-4257	Active
1e26157c-e770-485c-9d59-3fbd36ba3c0d	RES-005	Résident Aléatoire 05	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Bât. D – Apt 15	\N	CARTE-R-8359	Active
8893ed2f-5d92-440d-813f-174aa3984d8c	RES-006	Résident Aléatoire 06	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bât. B – Apt 28	\N	CARTE-R-6574	Active
bdb1fae0-116d-46e1-9cd9-585adae9090a	RES-007	Résident Aléatoire 07	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bât. C – Apt 07	\N	CARTE-R-2519	Active
e4a8bdec-551d-4899-9e10-fca4442d0c08	RES-008	Résident Aléatoire 08	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Bât. C – Apt 39	\N	CARTE-R-5333	Active
0b9a7ca4-e6e3-48d9-8f25-c157c55e9677	RES-010	Résident Aléatoire 10	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	Bât. A – Apt 36	\N	CARTE-R-5803	Active
f684f819-1f0b-4044-9a2f-0fa90daa9d97	RES-011	Résident Aléatoire 11	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Bât. C – Apt 37	\N	CARTE-R-4150	Active
e5fcfcd9-8f7f-4f6b-8688-1aca3c458ce7	RES-012	Résident Aléatoire 12	0ffb250f-4349-4c3d-8d44-83cd7381b177	Bât. B – Apt 19	\N	CARTE-R-2307	Active
fbb6cc65-fcc5-469e-89ef-fa474eaffc05	RES-009	Résident Aléatoire 09	5266ef0a-a0fb-4ace-a192-633b25fc86e7	Bât. D – Apt 35	\N	CARTE-R-3045	Bloquée
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, token_hash, user_id, created_at, expires_at) FROM stdin;
\.


--
-- Data for Name: shifts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shifts (id, agent_id, site_id, date, start_time, end_time, label) FROM stdin;
0ab307ac-d731-4968-b152-5f001f50de98	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-13	14:00:00	18:00:00	Ronde de sécurité
6631b6bb-a160-4ded-80b3-39bf1ac9d856	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-13	07:00:00	15:00:00	Surveillance parking
a723ac99-faf9-4f06-9214-901e462e6cad	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-09	09:00:00	13:00:00	Contrôle des accès
eab6841e-fc3b-4354-a257-6631209204f3	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-09	08:00:00	14:00:00	Surveillance parking
0bb62397-1336-4e71-840f-8f8a44ba45a7	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-09	13:00:00	21:00:00	Ronde de sécurité
0b870edd-80bb-4726-bc69-4b1420332175	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-09	15:00:00	23:00:00	Surveillance parking
d64d6d4a-a28c-45ed-a619-461507a25a04	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-10	07:00:00	15:00:00	Surveillance parking
26901aa3-ac0f-400a-8bb8-ea999045973d	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-12	16:00:00	22:00:00	Renfort ronde
64c5aa4f-9432-4f8b-88af-fa3b8bcf023d	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-08	15:00:00	23:00:00	Gardiennage
a6ebc2a5-74a4-46fc-8a6c-f5dc18a54e91	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-13	18:00:00	23:00:00	Contrôle des accès
2b17a039-432a-4a10-a3c0-7994b74f268f	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-12	18:00:00	22:00:00	Ronde de sécurité
65419021-b65d-49aa-8777-f4907db38e03	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-11	16:00:00	22:00:00	Surveillance parking
f2a72c4d-b97d-4b89-833b-0a886c349952	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-13	11:00:00	15:00:00	Renfort ronde
20ac5d0d-817d-47cd-b539-2690102643bc	acc8a7e5-28e2-40f9-ad42-d800a1174741	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-08	12:00:00	18:00:00	Renfort ronde
4f577506-3b93-4705-a39c-093e1f2f363e	f8a5df2f-73ec-45bd-91be-a9db986eb9a1	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-11	08:00:00	16:00:00	Contrôle des accès
3c828cbe-b3bf-457b-bc3f-521e5866db44	acc8a7e5-28e2-40f9-ad42-d800a1174741	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-11	12:00:00	20:00:00	Contrôle des accès
198ce307-18db-4747-9ab3-f8276616cded	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-10	19:00:00	23:00:00	Surveillance parking
6e05f8c0-1410-4520-b00b-00ad8e1459d7	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-11	09:00:00	15:00:00	Contrôle des accès
dcccd28c-c44b-4399-b29b-42608ec15616	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-11	19:00:00	23:00:00	Gardiennage
9fee11d2-d123-465d-8f03-4e3ff51652a8	acc8a7e5-28e2-40f9-ad42-d800a1174741	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-09	11:00:00	17:00:00	Ronde de sécurité
662998b3-218a-4d0c-b546-3bced92bc637	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-08	14:00:00	18:00:00	Surveillance parking
30c35b4e-24d6-43a7-8e65-eb874e6f94d6	3dfb9247-b198-4823-8a48-0a079f5b21d3	0ffb250f-4349-4c3d-8d44-83cd7381b177	2026-12-10	09:00:00	15:00:00	Gardiennage
4021dec8-8c0d-4cac-92db-8b0340de7ab6	002f9fbf-0d2f-49ca-bfbd-4c1af0aae070	79aa63c2-96e1-4e9e-90b6-8dd90f675d75	2026-12-13	15:00:00	21:00:00	Renfort ronde
6c84ae9a-b303-40fa-9989-643b6d218830	58becea4-ea19-40fd-a12f-26de1c2b9711	5266ef0a-a0fb-4ace-a192-633b25fc86e7	2026-12-12	11:00:00	17:00:00	Contrôle des accès
\.


--
-- Data for Name: sites; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sites (id, code, name, address) FROM stdin;
0ffb250f-4349-4c3d-8d44-83cd7381b177	ORANGERS	Résidence Les Orangers	\N
79aa63c2-96e1-4e9e-90b6-8dd90f675d75	ANDALOUS	Résidence Al Andalous	\N
5266ef0a-a0fb-4ace-a192-633b25fc86e7	PALMIERS	Résidence Les Palmiers	\N
\.


--
-- Data for Name: user_sites; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.user_sites (user_id, site_id) FROM stdin;
aa542686-b47c-41e5-bc4f-370d2b59663a	0ffb250f-4349-4c3d-8d44-83cd7381b177
aa542686-b47c-41e5-bc4f-370d2b59663a	79aa63c2-96e1-4e9e-90b6-8dd90f675d75
aa542686-b47c-41e5-bc4f-370d2b59663a	5266ef0a-a0fb-4ace-a192-633b25fc86e7
183bab78-69bd-4ab5-93f4-b046b1bc578c	0ffb250f-4349-4c3d-8d44-83cd7381b177
183bab78-69bd-4ab5-93f4-b046b1bc578c	79aa63c2-96e1-4e9e-90b6-8dd90f675d75
183bab78-69bd-4ab5-93f4-b046b1bc578c	5266ef0a-a0fb-4ace-a192-633b25fc86e7
2c0f62d3-2304-4757-a521-13ce41aef322	0ffb250f-4349-4c3d-8d44-83cd7381b177
2c0f62d3-2304-4757-a521-13ce41aef322	79aa63c2-96e1-4e9e-90b6-8dd90f675d75
2c0f62d3-2304-4757-a521-13ce41aef322	5266ef0a-a0fb-4ace-a192-633b25fc86e7
6948025e-f179-4711-9617-e01a452f34a1	0ffb250f-4349-4c3d-8d44-83cd7381b177
08c3f8da-87e9-4dc6-af3a-f87bb0cf48d7	0ffb250f-4349-4c3d-8d44-83cd7381b177
4d00e61f-ab3c-49f8-acc0-910ae3778a0e	0ffb250f-4349-4c3d-8d44-83cd7381b177
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password_hash, full_name, role, is_active) FROM stdin;
aa542686-b47c-41e5-bc4f-370d2b59663a	admin@3essas.test	$argon2id$v=19$m=65536,t=3,p=4$wI8a3DHv0o6z605nN/mytQ$yI+xFWKfZu1XFO1zxeGQxyjWj2HoBnl31IGH1SLQ+hk	Administrateur Test	admin	t
183bab78-69bd-4ab5-93f4-b046b1bc578c	gestionnaire@3essas.test	$argon2id$v=19$m=65536,t=3,p=4$L/wOL1LN7/gyq0ann+y/ig$AbrvqLQfhbX1T7w+lZsHG05P9j7/qU7rmp2IVpRFuGw	Gestionnaire Test	gestionnaire	t
2c0f62d3-2304-4757-a521-13ce41aef322	securite@3essas.test	$argon2id$v=19$m=65536,t=3,p=4$1d2Dzq8v8fl2Co0Y00BYNw$ye9kKLCzZ4r+Qrs8AAZ8IuvV8LJDo0bRuKrOIiD5APU	Responsable Sécurité Test	responsable_securite	t
6948025e-f179-4711-9617-e01a452f34a1	gardien@3essas.test	$argon2id$v=19$m=65536,t=3,p=4$3GKBRPdjsrPVih+uV2PSqw$6q+YuEhIRZMpuYsQo2ktorRhe6/2kr3kR+eT/zyXZD4	S. Exemple	gardien	t
08c3f8da-87e9-4dc6-af3a-f87bb0cf48d7	parking@3essas.test	$argon2id$v=19$m=65536,t=3,p=4$gkJD6KZWMsDSomxybuLEpw$vJBWPR14JmX/zhef4tfePhdpqwSaPgoAZVedsAVOurQ	Y. Démo	agent_parking	t
4d00e61f-ab3c-49f8-acc0-910ae3778a0e	resident@3essas.test	$argon2id$v=19$m=65536,t=3,p=4$eSaaWSrime2Ve5OlnHwUlA$cL+WSdLjTuQbltKffcODPxszzc7FwQEAr+i83jfo2hc	Résident Fictif 01	resident	t
\.


--
-- Name: agents agents_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_code_key UNIQUE (code);


--
-- Name: agents agents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_pkey PRIMARY KEY (id);


--
-- Name: agents agents_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_user_id_key UNIQUE (user_id);


--
-- Name: documents documents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_pkey PRIMARY KEY (id);


--
-- Name: incident_events incident_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_events
    ADD CONSTRAINT incident_events_pkey PRIMARY KEY (id);


--
-- Name: incidents incidents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidents
    ADD CONSTRAINT incidents_pkey PRIMARY KEY (id);


--
-- Name: missions missions_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.missions
    ADD CONSTRAINT missions_code_key UNIQUE (code);


--
-- Name: missions missions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.missions
    ADD CONSTRAINT missions_pkey PRIMARY KEY (id);


--
-- Name: parking_zones parking_zones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parking_zones
    ADD CONSTRAINT parking_zones_pkey PRIMARY KEY (id);


--
-- Name: place_changes place_changes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_changes
    ADD CONSTRAINT place_changes_pkey PRIMARY KEY (id);


--
-- Name: places places_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_pkey PRIMARY KEY (id);


--
-- Name: pointages pointages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pointages
    ADD CONSTRAINT pointages_pkey PRIMARY KEY (id);


--
-- Name: resident_requests resident_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resident_requests
    ADD CONSTRAINT resident_requests_pkey PRIMARY KEY (id);


--
-- Name: residents residents_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.residents
    ADD CONSTRAINT residents_code_key UNIQUE (code);


--
-- Name: residents residents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.residents
    ADD CONSTRAINT residents_pkey PRIMARY KEY (id);


--
-- Name: residents residents_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.residents
    ADD CONSTRAINT residents_user_id_key UNIQUE (user_id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: shifts shifts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shifts
    ADD CONSTRAINT shifts_pkey PRIMARY KEY (id);


--
-- Name: sites sites_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_code_key UNIQUE (code);


--
-- Name: sites sites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sites
    ADD CONSTRAINT sites_pkey PRIMARY KEY (id);


--
-- Name: parking_zones uq_parking_zones_site_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parking_zones
    ADD CONSTRAINT uq_parking_zones_site_code UNIQUE (site_id, code);


--
-- Name: places uq_places_zone_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT uq_places_zone_code UNIQUE (zone_id, code);


--
-- Name: user_sites user_sites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_sites
    ADD CONSTRAINT user_sites_pkey PRIMARY KEY (user_id, site_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: ix_incident_events_incident_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_incident_events_incident_id ON public.incident_events USING btree (incident_id);


--
-- Name: ix_incidents_ref; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_incidents_ref ON public.incidents USING btree (ref);


--
-- Name: ix_incidents_site_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_incidents_site_id ON public.incidents USING btree (site_id);


--
-- Name: ix_parking_zones_site_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_parking_zones_site_id ON public.parking_zones USING btree (site_id);


--
-- Name: ix_place_changes_place_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_place_changes_place_id ON public.place_changes USING btree (place_id);


--
-- Name: ix_places_zone_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_places_zone_id ON public.places USING btree (zone_id);


--
-- Name: ix_pointages_agent_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_pointages_agent_id ON public.pointages USING btree (agent_id);


--
-- Name: ix_resident_requests_resident_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_resident_requests_resident_id ON public.resident_requests USING btree (resident_id);


--
-- Name: ix_residents_site_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_residents_site_id ON public.residents USING btree (site_id);


--
-- Name: ix_sessions_token_hash; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_sessions_token_hash ON public.sessions USING btree (token_hash);


--
-- Name: ix_shifts_agent_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_shifts_agent_id ON public.shifts USING btree (agent_id);


--
-- Name: agents agents_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: agents agents_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.agents
    ADD CONSTRAINT agents_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: documents documents_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: incident_events incident_events_author_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_events
    ADD CONSTRAINT incident_events_author_user_id_fkey FOREIGN KEY (author_user_id) REFERENCES public.users(id);


--
-- Name: incident_events incident_events_incident_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_events
    ADD CONSTRAINT incident_events_incident_id_fkey FOREIGN KEY (incident_id) REFERENCES public.incidents(id) ON DELETE CASCADE;


--
-- Name: incidents incidents_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidents
    ADD CONSTRAINT incidents_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.agents(id);


--
-- Name: incidents incidents_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidents
    ADD CONSTRAINT incidents_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: incidents incidents_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidents
    ADD CONSTRAINT incidents_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: missions missions_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.missions
    ADD CONSTRAINT missions_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.agents(id);


--
-- Name: missions missions_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.missions
    ADD CONSTRAINT missions_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: parking_zones parking_zones_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.parking_zones
    ADD CONSTRAINT parking_zones_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: place_changes place_changes_author_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_changes
    ADD CONSTRAINT place_changes_author_user_id_fkey FOREIGN KEY (author_user_id) REFERENCES public.users(id);


--
-- Name: place_changes place_changes_place_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.place_changes
    ADD CONSTRAINT place_changes_place_id_fkey FOREIGN KEY (place_id) REFERENCES public.places(id);


--
-- Name: places places_zone_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.places
    ADD CONSTRAINT places_zone_id_fkey FOREIGN KEY (zone_id) REFERENCES public.parking_zones(id);


--
-- Name: pointages pointages_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pointages
    ADD CONSTRAINT pointages_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.agents(id);


--
-- Name: resident_requests resident_requests_resident_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.resident_requests
    ADD CONSTRAINT resident_requests_resident_id_fkey FOREIGN KEY (resident_id) REFERENCES public.residents(id) ON DELETE CASCADE;


--
-- Name: residents residents_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.residents
    ADD CONSTRAINT residents_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: residents residents_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.residents
    ADD CONSTRAINT residents_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: shifts shifts_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shifts
    ADD CONSTRAINT shifts_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.agents(id) ON DELETE CASCADE;


--
-- Name: shifts shifts_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shifts
    ADD CONSTRAINT shifts_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id);


--
-- Name: user_sites user_sites_site_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_sites
    ADD CONSTRAINT user_sites_site_id_fkey FOREIGN KEY (site_id) REFERENCES public.sites(id) ON DELETE CASCADE;


--
-- Name: user_sites user_sites_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_sites
    ADD CONSTRAINT user_sites_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


