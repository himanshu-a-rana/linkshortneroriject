# UI Agent Instructions

**Last updated: 2026-03-04**

## Purpose
This document provides mandatory guidelines for agents working on the UI layer of the Link Shortener project.

---

## 1. Component Library
- **All UI elements must use [shadcn/ui](https://ui.shadcn.com/) components.**
- **Do NOT create custom UI components.**
- If a required UI element is not available in shadcn/ui, consult a maintainer before proceeding.

## 2. Usage
- Import shadcn/ui components from `components/ui/`.
- Do not modify generated shadcn/ui files directly. If customization is needed, wrap the component in a new file.

## 3. Styling
- Use Tailwind CSS v4 utility classes for all styling.
- Use the `cn()` helper from `lib/utils.ts` for conditional class names.
- Do not use inline `style` props unless absolutely necessary.

## 4. Accessibility
- Ensure all interactive elements have accessible labels (`aria-label`, `aria-describedby`, or visible text).
- Use semantic HTML elements.

## 5. Directory Structure
- Place all reusable UI components in `components/ui/` (created by shadcn CLI).
- Do not create new component directories outside this convention.

## 6. References
- See [AGENTS.md](../AGENTS.md) for project-wide standards.

---

**Summary:**
> All UI must use shadcn/ui components. No custom UI components are allowed. Follow Tailwind and accessibility best practices.
