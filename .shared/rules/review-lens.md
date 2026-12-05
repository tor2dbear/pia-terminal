# Review lens — the shared break-mode checklist

The classes of bug that reviewers keep finding across the projects. Read a diff against them in
break mode: for each change, ask *what state could reach this line that the author didn't
test?* Almost every recurring finding is a second-order bug — invisible in the diff, visible
only when you imagine a thrown exception, a race, an adversarial input or a focus landing
somewhere odd.

A project may keep its own lens (`docs/review-lens.md`) for classes that only exist there;
the entries below apply everywhere.

## 1. Trust boundaries and origin checks

- **Shape:** a suffix or wildcard match wider than intended lets a foreign host through
  (`endsWith(".netlify.app")` also matches `attacker.netlify.app`); a redirect is followed
  without checking its target again; foreign HTML is passed through instead of rebuilt.
- **Catch:** match an explicit allowlist; check every redirect hop; test that a foreign host is
  refused *and* a legitimate one allowed.

## 2. Load order and races

- **Shape:** an `async` script and the `defer` script it depends on race; a module captures a
  seam object at evaluation time before it is published; two requests finish in the wrong order
  and the older answer wins.
- **Catch:** sequence dependent loads, resolve seams at call time, tag async results with what
  they answer and drop stale ones.

## 3. Focus and keyboard

- **Shape:** a focus trap assumes `overlay.contains(activeElement)` means focus is inside — not
  when the active element is an iframe, or a control that just became disabled.
- **Catch:** treat an active element missing from the focusable set as a boundary; test the
  "just became disabled" case.

## 4. Storage that can fail

- **Shape:** code acts as if a write succeeded when `localStorage`, IndexedDB or a quota said
  no (private mode, full disk), and navigates on a value that was never saved.
- **Catch:** storage helpers report success or failure, callers branch on it; test the throwing
  path.

## 5. State that a resize, a reload or a second tab resets

- **Shape:** assigning `canvas.width` clears the only painted frame when nothing repaints
  (reduced motion, paused mode); state kept in memory is gone after a reload; two tabs write the
  same record.
- **Catch:** repaint after every resize; decide what survives a reload; test the reduced-motion
  and second-tab paths.

## 6. What gets served

- **Shape:** a static-assets Worker serving the repository root also serves files nobody meant
  to publish — tests, config, agent notes, `.shared/` — because `.assetsignore` was not updated.
- **Catch:** a new top-level file or folder in a repo served from `.` is either added to
  `.assetsignore` or deliberately public. Check the dry-run's asset list when in doubt.

## 7. Tests that pass for the wrong reason

- **Shape:** a test waits a fixed time instead of for the thing that should happen; a test
  environment (jsdom, linkedom) answers differently from a browser on exactly the question
  under test; a fixture's dates are fixed and age out.
- **Catch:** wait for the event, not the clock; test parsing and layout in a real browser;
  count fixture dates from now.

## Adding an entry

When a finding fits none of the above and could happen in another project, add it here in a PR
to `tor2dbear/shared`: the **shape**, how to **catch** it, and in the PR description where it
was seen. A class that belongs to one project goes in that project's own lens.
