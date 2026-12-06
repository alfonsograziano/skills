# Scaffolds for "add a new X"

Slug: `scaffolds`.

## What it is

A generator, a template or a skill that creates the boilerplate for the task the team repeats most: a new endpoint, component, service, module, migration, package, spec or page. It writes the files in the right places, with the right names, wired in the right way, so the person or agent only fills in the logic. Any ecosystem's generator counts, and so does a template folder or a skill that names an example to copy.

## Why it matters

Without a scaffold, the agent copies the nearest similar file, which may follow a pattern the team has dropped or miss one of the places a new X must be registered (route, test, client, docs, permission list).

## How to check

This check applies when the team repeats an "add a new X" task. Find out from `git log`: look for commits that add the same set of files again and again (`git log --diff-filter=A --name-only` and group the new files by folder and suffix), and commit messages like "add X endpoint" or "new Y component". Then look for a generator or template: plop (`plopfile.js`) or hygen (`_templates/`) in JS/TS, yeoman, Nx generators, Angular schematics, `rails generate` and custom generators in `lib/generators/`, `django-admin startapp` or a custom management command, cookiecutter (`cookiecutter.json`) or copier (`copier.yml`) templates, Maven archetypes, `dotnet new` templates (`.template.config/`), `cargo generate`, Laravel's `php artisan make:*`, a `specs/_template/` folder for specs, gen targets in the task runner, a plain script that copies a template folder, and skills that scaffold or name an example to copy.

- present: the most repeated "add a new X" task has a generator, template or skill, it produces the current pattern, and the instruction set or a skill names it.
- weak: a scaffold exists but produces an old pattern, misses some of the files a real "add X" commit touches, or nothing tells the agent it exists. Name what it misses.
- missing: the team repeats an "add a new X" task and nothing creates the boilerplate.

This slug owns the "add a new X" gap. A skill that creates the boilerplate makes this check `present`, and when no skill or template does, record the gap here only: under `skills`, judge the other repeated workflows, so one missing "add a post" helper is not counted twice.

## How to add or fix

Take the two or three most recent "add X" commits as the source of truth. List every file they add or change. That list is the scaffold.

Use the generator the stack already has (Rails, Nx, Angular, Laravel and `dotnet new` all have one built in). If there is none, a template folder plus a short script, or a skill, is enough. For a skill, a sketch:

```markdown
---
name: add-<x>
description: Use when adding a new <x> under <path>. Creates the files and wires them in.
---

1. Run `<gen command> <name>` (or copy `<template path>` to `<target path>/<name>`).
2. Register it in <file> and <file>.
3. Fill in the logic, then the test in <test path>.
4. Run `<check command>`.

The current best example is <path to a recent, clean X>.
```

Expose the generator through the task runner (see `cli-scripts`) and name it in the instruction set or the skill.

## How to verify

Run the generator for a throwaway name, then run the check command. It must pass, or fail only on the TODOs the template leaves on purpose. Compare the files it created with a recent real "add X" commit; the sets should match. Delete the throwaway output afterwards.

## If declined

The user accepts that the agent copies whatever similar file it finds first, so new code may follow an old pattern or miss a place where it should be registered.
