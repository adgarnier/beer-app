# Pub'lish

**Pub'lish** is a Python-based application for exploring pubs in the Oxford area. Functionality includes pub-tracking, pub-crawl, and statistics to track your pub'lishes (visits to the pub)!

## Installation & Requirements

### Browser-only preview

The GitHub Pages preview lets people explore Oxford pubs, search and mark visits in their browser, without an account. Visits stay on the same browser and device and may be lost if its data is cleared; they do not sync across devices. This preview is separate from the account-based web app below.

To try it locally, run `python scripts/build_preview.py`, then `python -m http.server 8000 --directory build/preview` and open http://127.0.0.1:8000/. The existing documentation workflow builds the preview at `app/` alongside the documentation when changes are published to GitHub Pages.

### Account-based web preview

The web version is an early **local development preview**, separate from the terminal app. It supports account creation, sign-in, pub search and per-account visits. It uses a local SQLite database, so accounts persist between restarts on this computer; syncing across devices requires a deployed server and shared database.

From the project directory, with Python 3.12 or newer:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -e .
python manage.py migrate
python manage.py runserver
```

Open http://127.0.0.1:8000/ and create an account. Run `python manage.py test beer_app.web` to check the web app.

In local development, confirmation and password-reset emails are printed in the terminal running the server. Open the link in the message to confirm your account. Previously created local accounts do not have a recovery email; use a new account to try the complete flow.

The preview does not yet include crawl planning or statistics in the web interface, and does not import the terminal app's visit history.

### Preparing a public deployment

The repository includes a **disposable free-preview** configuration for Render in `render.yaml`. It defines a free Python web service and free PostgreSQL database. Review Render's current limits and charges before creating either. See [Render's Django guide](https://render.com/docs/deploy-django) for service setup. No service is created until you connect the repository and apply the blueprint. The preview is internet-accessible, not private; do not invite the public or store real users' data before completing the launch requirements below.

One straightforward combination is a paid Render web service and paid Render Postgres, with [Resend](https://resend.com/) for confirmation and reset emails. The free Render database expires after 30 days and has no managed backups, so use it only for a disposable preview. A paid database has point-in-time recovery; check the recovery window and practise a restore. Resend requires a verified sending domain and its free tier has daily and monthly limits. Review current prices and limits before signing up.

1. Push these changes to a repository you control. In Render, create a Blueprint from that repository and review the proposed web service and database, including their regions and plans.
2. Set `DJANGO_ALLOWED_HOSTS` to the exact public hostname, without `https://`, such as `your-service.onrender.com`. Add any custom domain as a comma-separated hostname. The blueprint generates `DJANGO_SECRET_KEY` and connects `DATABASE_URL` to its PostgreSQL database. Configure a transactional email provider: set `EMAIL_HOST`, `EMAIL_PORT` (STARTTLS, normally 587), `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, and `DEFAULT_FROM_EMAIL` to a verified sender. Never commit credentials. Check the hosting provider permits the selected SMTP port.
3. Apply the blueprint. The start command runs database migrations before launching Gunicorn. Render provides HTTPS; production settings require HTTPS and secure cookies. The production configuration trusts `X-Forwarded-Proto` and must only be used behind a trusted proxy that sets or replaces that header. The health endpoint is `/healthz/`.
4. Verify that signup, login, a visit, logout and login from a second browser work, and that another account cannot see the visit. Confirm the visit survives a service restart. Configure database backups and test restoring one before relying on the service.

For Resend, create an API key with sending permissions and enter the following values as Render environment variables: `EMAIL_HOST=smtp.resend.com`, `EMAIL_PORT=2587`, `EMAIL_HOST_USER=resend`, `EMAIL_HOST_PASSWORD` as the API key, and `DEFAULT_FROM_EMAIL` as a permitted sender. Resend documents port 2587 for STARTTLS, and Render's free plan blocks SMTP ports 25, 465 and 587; verify port 2587 and delivery in the deployed preview. Enter the key directly in the provider's environment settings, not in Git or chat. For public email, add your sending domain in Resend, publish the DNS records it supplies, wait for verification, and use an address on that domain. Sending mail does not automatically create a mailbox to receive replies; arrange a separate contact address.

**Before inviting the public:** configure and test independent rate limiting or bot protection at the hosting edge for signup, login, password reset and confirmation resend; these routes are currently unthrottled. Complete and publish a privacy notice with the operator's identity, contact details, lawful basis, retention, backup handling, providers and user rights. Review pub data rights and map tile usage. Set up error monitoring, a support contact, database backups and a tested restore process. Review account security and test email delivery and all account flows on the deployed service. These are outstanding launch requirements, not features supplied by the blueprint.

Production settings require a PostgreSQL `DATABASE_URL`, a strong `DJANGO_SECRET_KEY`, and explicit `DJANGO_ALLOWED_HOSTS`; they fail to start if these are absent. The local SQLite database is not transferred automatically: existing preview accounts and visits require an explicit migration if they need to be preserved. Avoid changing pub IDs in the CSV because saved visits refer to those IDs.

- Requires Python 3.12 or later

- Use the package manager [pip](https://test.pypi.org/project/beer-app-adgarnier/) to install **Pub'lish**.

     ```bash
     python -m pip install --index-url https://test.pypi.org/simple/ --extra-index-url https://pypi.org/simple/ beer-app-adgarnier
     ```

## Usage

### Run the App
```beer-app```.

### Get a list of available commands:
Run ```--help``` or ``` command --help```.

Example commands:
```
Launch
  Open the interactive Oxford pub map in your browser.
  Use 'launch --help' for more information.

Load
  Add pubs to the map. Choose from all, visited, or unvisited pubs.
  You can also enter 'load all', 'load visited', or 'load unvisited'.
  Use 'load --help' for more information.

Unload
  Remove the currently loaded pubs from the map.
  Use 'unload --help' for more information.

Search
  Search the loaded pubs using names, roads, locations, sponsors, or other keywords.
  Use 'search --help' for more information.

Visit
  Mark pubs as visited and see the pubs you have already visited.
  Use 'visit --help' for more information.

Stats
  Create a graph showing how many times you have visited each pub.
  Use 'stats --help' for more information.

Crawl
  Create your own pub crawl.
  Use 'crawl --help' for more information.

Quit
  Stop the map server and close PUB'LISH.
```

### Run the App
For more usage information, visit the website [here](https://adgarnier.github.io/beer-app/). 

## License & Disclosures
This project is licensed under the MIT license. See: [MIT](LICENSE).  
Disclosures can be found [here](DISCLOSURES.md).  
For the use of AI in this project, see the [AI Disclosure](AI_DISCLOSURE.md).  

## Acknowledgements
Once upon a time, three brave adventurers set out to map the pubs of Oxford. Andy carried the map, Andrew carried the data, and Josef carried a suspiciously large snack.

Together they built Pub'lish: a noble app for finding pubs, planning crawls, and remembering visits that might otherwise blur into legend. They battled bugs, tangled paths, and the occasional chart that refused to behave. At last, the pubs were plotted, the statistics were poured, and the team celebrated their victory with a well-earned pint—after confirming it was in the dataset, of course.

A special thanks to 'Cold Beer' for the idea and the DTC for the skills to tackle such an important app for the greater Oxford community.
