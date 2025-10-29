# PDF Version Control System

take-home for solstice to build a version control system for PDFs 

## what it does

- upload PDFs (drag/drop or click)
- make annotations (highlights, notes, shapes)
- commit versions with messages
- compare any two versions to see what changed
- export PDF with full changelog

## tech

- Next.js 15 (app router)
- Nutrient Web SDK for PDF viewing/annotations
- pdf-lib for generating exports
- localStorage for persistence
- TypeScript because types are nice

## why these choices

**Nutrient (formerly PSPDFKit)**: needed something that could handle annotations out of the box. tried react-pdf first but it's view-only. Nutrient has free trial and good docs.

**localStorage over IndexedDB**: requirements said "client-first storage" - localStorage was faster to implement and works fine for this scope. would use IndexedDB for production with large PDFs.

**pdf-lib for export**: generates PDFs client-side. used it to insert a changelog page at the front with version history.

## what's missing

**text editing**: requires the paid content-editor license + Document Engine backend. the free trial only includes annotations. i focused on annotation versioning which demonstrates the core version control concept.

**inline PDF callouts**: requirements asked for callouts on each page showing where changes happened. this would need coordinate mapping from annotations back to page positions - doable but time-intensive. current implementation shows diffs in a side panel instead.

**diff-match-patch text comparison**: requirements mentioned this specifically. would extract text from PDFs and show word-level diffs. skipped this to prioritize getting the annotation versioning solid.

## setup
```bash
npm install
npm run dev
```

open localhost:3000

## how it works

### version control
each "commit" snapshots the current PDF state using Nutrient's `exportInstantJSON()`. this captures all annotations as structured data. versions are stored in localStorage with metadata (timestamp, message, document URL).

### loading versions
uses `forwardRef` pattern to expose methods from PDFViewer to parent. when loading a version, it reloads the PDF with that version's annotation data via `instantJSON` config option.

### comparing versions
filters annotation arrays by ID to find added/removed items. shows results in side panel with annotation type and page number.

### export
uses pdf-lib to load original PDF, insert new first page, render version history as text, and download result.

## if i had more time

- better diff visualization (side-by-side PDF view)
- text extraction + diff-match-patch integration  
- inline callouts on affected pages
- edit version messages after commit
- clear all versions button
- better mobile layout

## notes

assignment was pretty aggressive for a take-home - especially the text editing requirement which needs paid licenses. focused on shipping working core features over perfect implementation of everything.

built this over two nights so code could definitely be cleaner. some things i'd refactor:
- extract diff logic to separate util
- proper TypeScript types instead of `any` for annotation data
- component for the diff display instead of inline JSX
- better error handling for PDF loading failures