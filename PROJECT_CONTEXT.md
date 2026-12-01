
# ResQAI — Project Context

## 1. Hackathon

**Event:** PromptWars × TechSpark Hackathon  
**Date:** December 1, 2026  
**Project:** ResQAI — Agentic AI for Disaster Assessment and Emergency Response  
**Initial disaster focus:** Floods

## 2. Problem and Goal

Disaster teams need timely, location-aware information to understand affected areas and plan response actions.

ResQAI aims to combine disaster imagery, geographic information, and available response-resource data to support assessment and emergency planning.

Build a **working, explainable prototype** that helps users assess a flood-affected region and understand which areas may need attention first.

## 3. Initial Scope: One Pilot Region

- Start with one selected pilot region, such as a town, district, or smaller operational zone.
- Let users select the region before beginning an assessment.
- Keep the system expandable to additional regions later.
- Do not claim coverage or accuracy for areas that have not been tested.

## 4. Main User Workflow

Keep the experience simple for non-technical users:

1. **Select region** — choose the pilot area.
2. **Upload imagery** — provide a supported flood image or video.
3. **Review assessment** — inspect detected objects or affected areas and their locations, where location data is available.
4. **View map** — explore the assessment on a map.
5. **Review response recommendations** — see suggested priorities, explanations, and any missing information.
6. **Export report** — download supported detection and assessment results.

Use clear labels, readable text, helpful error messages, and a small number of steps.

## 5. Features and Differentiators

- **Region-based dashboard:** show information relevant to the selected pilot region.
- **Guided assessment workflow:** make the process understandable without requiring AI or GIS expertise.
- **Explainable priorities:** show why an area is flagged and what evidence supports the recommendation.
- **Evidence-aware results:** distinguish model detections, estimates, and user-provided information.
- **Resource-aware planning:** use reliable resource and facility data when available; clearly identify gaps when it is not.
- **Location-source awareness:** record where coordinates came from and their known accuracy when that information is available.
- **Expandable design:** structure the project so more regions and disaster types can be added later.

## 6. Open-Source Model and NavIC

- Prefer an open-source model with a suitable license for the project and document its source, license, intended use, and limitations.
- Run the model within our own application backend or local environment where feasible, rather than relying on a paid AI API.
- Use **NavIC-supported positioning when available and useful**, such as when compatible hardware or valid NavIC-derived location data is provided.
- NavIC is optional for the initial prototype. Do not make the project depend on NavIC hardware unless the team confirms access to compatible equipment.
- Do not claim that coordinates came from NavIC unless the positioning source is verified.
- Do not claim a specific location accuracy, including 10 m mean positional error, unless it has been measured and validated.

## 7. Proposed Technology

- **Frontend:** React + Vite
- **Backend:** Python + FastAPI
- **Computer vision:** YOLO and/or OpenCV, based on the chosen model and task
- **Map:** Leaflet
- **Agent coordination:** LangGraph, if it adds useful coordination and explainability
- **Initial database:** SQLite; consider PostgreSQL if required

Choose tools based on what can be implemented and tested reliably within the hackathon.

## 8. Data and Trustworthiness

- Use real imagery and reliable geographic/resource data where available.
- Clearly label sample data, simulated results, estimates, and unverified information.
- Do not pretend to process real imagery when showing mock or sample results.
- Do not invent live locations, available resources, road conditions, or emergency conditions.
- Do not present model output as confirmed ground truth.
- Preserve the source and timestamp of data when available.

## 9. Evaluation Criteria

Address all six evaluation areas:

- **Code Quality:** clear structure, readable code, and sensible error handling.
- **Security:** validate uploads, restrict file types and sizes, and avoid exposing secrets.
- **Efficiency:** keep processing practical for the available hardware and show progress during longer tasks.
- **Testing:** test the main workflow, failure cases, and model behavior on available sample data.
- **Accessibility:** provide readable labels, clear navigation, keyboard-friendly controls, and understandable feedback.
- **Problem Statement Alignment:** demonstrate imagery assessment, location-aware results, explainable prioritisation, and response-planning support.

## 10. Development Environment

- Operating system: Windows 11
- IDE: VS Code
- Python: 3.13
- Node.js and npm: installed
- Project folder: `C:\ResQAI`
- Frontend folder: `C:\ResQAI\frontend`

## 11. Working Approach

- Build in small, testable steps.
- Explain each command before asking the user to run it.
- Avoid changing many files at once.
- Prioritise a functioning end-to-end prototype over a large but incomplete feature set.
- Test each major feature before adding the next one.
- Keep implementation and claims aligned with what the prototype actually demonstrates.
