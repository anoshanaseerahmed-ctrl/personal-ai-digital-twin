# Personal AI Digital Twin Website

A dark-themed, responsive personal portfolio and client-side AI Digital Twin website built with pure **HTML5**, **CSS3**, **Vanilla JavaScript**, and **JSON**.

## Features

- **Data-Driven Content (`data/profile.json`)**: Dynamically renders identity, education, skills, teaching experience, projects/courses, services, and contact details without hardcoding personal data.
- **Zero-Secret Client-Side AI Digital Twin**: Interactive chat assistant (available both inline in the `#ai-assistant` section and as a floating chat drawer) grounded strictly in `data/profile.json`, with quick-prompt chips, typing indicator, and synchronized chat history.
- **Interactive Filtering & Forms**: Category tabs for skills (`All`, `Tech & Design`, `Arts & Crafts`, `Soft Skills`), one-click service inquiry pre-fill, and client-side contact form validation.
- **Responsive Mobile-First UI**: Adapts cleanly across mobile, tablet, and desktop screens with accessible navigation and `prefers-reduced-motion` support.

## Project Structure

```text
personal-ai-digital twin/
├── AGENTS.md            # Project requirements & agent rules
├── README.md            # Documentation
├── index.html           # Semantic HTML5 layout (all 8 sections + chat drawer)
├── style.css            # Dark theme design system & responsive breakpoints
├── script.js            # Profile loader, DOM renderers, UI logic & AI Twin engine
└── data/
    └── profile.json     # Single source of truth for profile data
```

## Running Locally

Because browsers restrict `fetch("./data/profile.json")` when opening `index.html` directly via `file://`, run a local static server from the project folder:

### Using Python
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Using VS Code
Open the folder in VS Code and click **Go Live** with the **Live Server** extension.

## Updating Profile Information

Edit `data/profile.json` to fill in placeholders or add new details:
- Replace `education_and_courses.college_name` (`"Write your college name here"`) with your college name.
- Add real items to `achievements_and_projects`.
- Optionally add a `"contact": { "email": "you@example.com" }` object or `"services": [...]` array; the site and AI Digital Twin will automatically pick them up without exposing any API keys or secrets.
