# Dev Journal

A responsive multi-page React blog built for Dev Bootcamp Session 4.

## Features

- React Router routes for post list, detail, new post, about, and 404 pages
- Shared navigation with active link styling
- API loading with loading, error, empty, and success states
- Controlled publish form with per-field validation
- Responsive desktop and mobile layouts

## Run locally

```bash
npm install
npm run dev
```

## Routes

- `/` - Post list
- `/posts/:id` - Post detail
- `/new` - New post form
- `/about` - About page
- `*` - 404 page

Posts are loaded from the [JSONPlaceholder posts API](https://jsonplaceholder.typicode.com/posts).
