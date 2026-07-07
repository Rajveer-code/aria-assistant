# Connecting Gmail + Calendar (Google OAuth)

ARIA's Gmail and Calendar integrations use the real Google API. The code is
fully wired — inbox, search, send, draft, today's events, and create-event all
work once you grant consent. Until then those capability nodes stay honestly
**dark** and the panels show a "not connected" state.

Consent is a one-time, local, user-side step (it needs *your* Google account and
an OAuth client only you can create). Nothing leaves your machine except the
calls you make to Google's own API.

## 1. Create an OAuth client (Google Cloud Console)

1. Go to <https://console.cloud.google.com> and create a project (or pick one).
2. **APIs & Services → Library** → enable **Gmail API** and **Google Calendar API**.
3. **APIs & Services → OAuth consent screen** → choose **External**, fill in the
   app name + your email, and add yourself under **Test users**.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID** →
   application type **Desktop app**.
5. **Download JSON** for that client.

## 2. Drop the credentials in place

Save the downloaded file as:

```
integrations/credentials.json
```

(That exact path is what `integrations/google_auth.py` looks for.)

## 3. Grant consent (first run)

The first time ARIA calls Gmail or Calendar, `google_auth.get_credentials()`
opens a browser window via `run_local_server` for you to sign in and approve the
requested scopes:

- `gmail.modify`, `gmail.send` — read/search/send/draft mail
- `calendar` — read/create events

After you approve, the token is cached at `integrations/token.json` and reused
(auto-refreshed) on subsequent runs — you won't be prompted again.

You can trigger this from the running app by opening the **Mail** or **Calendar**
panel, or by hitting `GET /integrations/emails` once.

## 4. Verify

- Capability dock: **Email** and **Calendar** glyphs light up (no longer dim).
- Mail panel → Inbox lists recent threads; Compose can send / save a draft.
- Calendar panel → Today lists events; New event creates one.

## Security notes

- `credentials.json` and `token.json` are **secrets** — keep them out of git
  (add to `.gitignore`) and never share them.
- Scopes are the minimum needed for the panels' features.
- All requests go directly from your machine to Google; ARIA stores nothing
  beyond the cached token.
