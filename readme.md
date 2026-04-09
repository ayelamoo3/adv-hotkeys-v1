# Current Hotkeys
Hotkeys target different operations in different contexts.


## Contexts:
*note: there may be official terms for these, but i haven't quite figured out what they might be*

### Pages
#### Item Pages:
- details:
  - Displays an individual item 
  - Has navigatable tabs in a sidebar pertaining to that item's metadata
- Includes:
  - Scene Page (ie. `http://localhost:9999/scenes/<number>`)
    - contains:
      - `scene-tabs`, which include these tabs:
        - Details
        - Queue
        - Markers
        - Group
        - Filters
        - File Info
        - History
        - Edit
      - `scene-player`
  - Image Page (ie. `http://localhost:9999/images/<number>`)
    - contains:
      - `image-tabs`, which include these tabs:
        - Details
        - File Info
        - Edit
      - `image-container`


#### List Pages: 
- details:
  - display searchable collections or cards pertaining to a particular type of item
  - can be filtered and used to apply changes to multiple items at once via a selection modal triggered from the `has-selection btn-toolbar` 
  - may be nested on other pages and accessible via navigatable tabs
- Includes:
  - Scenes Page (ie. `http://localhost:9999/scenes?...`)
  - Images Page (ie. `http://localhost:9999/images?...`)
  - Performers Page (ie. `http://localhost:9999/performers?...`)
  - Tags Page (ie. `http://localhost:9999/tags?...`)
- all these pages contain:
  - `gallery-card`s of items in a grid, list, or wall viewing format
  - `filtered-list-toolbar btn-toolbar` which turns into `filtered-list-toolbar has-selection btn-toolbar` when one or more cards are selected


#### Compilation Pages: 
- details:
  - associated with a particular entity and its metadata
  - associated entities span multiple item types 
    - ie. may be associated with multiple kinds of items. 
    - eg. a performer may be associated with images, scenes, galleries, etc.
  - these pages have two modes:
    - display mode: page of tabs for navigating to list pages
    - edit mode: page `detail-header` turns into `detail-header edit`
- Includes:
  - Performer Page (ie. `http://localhost:9999/performers/<number>`)
  - Tag Page (ie. `http://localhost:9999/tags/<number>`)
- all these pages contain:
  - `detail-header` 
    - displays metadata and contains buttons for editing that metadata 
      - Edit button: `<button type="button" class="edit btn btn-primary">Edit</button>`
        - converts `detail-header` to `detail-header edit`, allows user to enter changes to metadata
      - Delete button: `<button type="button" class="delete btn btn-danger">Delete</button>`
        - opens Delete Modal (see [Modal Section](#confirmation-modals) below)
  - `detail-body` 
    - contains navigatable tabs including:
      - Scenes
      - Images
      - Galleries
      - Groups
      - Markers (for Tag Pages)
      - Performers (for Tag Pages)


### Components
#### Confirmation Modals
- details:
  - appear on list page types when `filtered-list-toolbar has-selection btn-toolbar` is available (ie. selected one or more items on page)
  - a modal pops up on screen containing dialog (`modal-dialog`) and two buttons in the footer:
    - Either an Apply or Delete button (depending on modal, depending on action selected from toolbar)
      - Apply: `<button type="button" class="ml-2 btn btn-primary">Apply</button>`
      - Delete: `<button type="button" class="btn btn-danger">Delete</button>`
    - and a Cancel button:
      - on Edit modals: `<button type="button" class="ml-2 btn btn-secondary">Cancel</button>`
      - on Delete modals: `<button type="button" class="btn btn-secondary">Cancel</button>`

#### Edit Tabs
- multiple kinds of pages contain tabs or adjust themselves for editing
  - when select "Edit" tab, opens pane where user can enter metadata updates
  - contains buttons in an `form-container edit-buttons-container ...`, including:
    - Save: `<button type="button" class="edit-button btn btn-primary">Save<div></div></button>`
    - Delete: `<button type="button" class="edit-button btn btn-danger">Delete</button>`


---
## Current Behavior:
described on a per-page, per-component basis.  
all vanilla shortcuts, whether noted here or not, are still active.
- some vanilla shortcuts noted in description below, marked as (v)
- some vanilla shortcuts were reimplemented, marked as (r)

#### list pages
on all list pages (ie. {
- Scenes (`http://localhost:9999/scenes?...`), 
- Images (`http://localhost:9999/images?...`), 
- Performers (`http://localhost:9999/performers?...`), 
- Tags (`http://localhost:9999/tags?...`)
}):
  - no custom shortcuts currently, all vanilla
  - when items are selected (ie. `filtered-list-toolbar has-selection btn-toolbar`) and Edit Modal opened:
    - "s s" applies changes/updates to selected items
    - "esc esc" cancels changes/updates to selected items, but retains current selection

#### item pages
on scene pages (ie. `http://localhost:9999/scenes/<number>...`):
- "a" is for navigating to "Details" tab (v)
- "i" is for navigating to "File Info" tab (v)
- "p" is for navigating to "File Info" tab and copying file path 
- "h" is for navigating to "History" tab (v)
- "e" is for navigating to "Edit" tab (r)
- in edit tab:
  - "s s" is for saving current changes (v)

on image pages (ie. `http://localhost:9999/images/<number>/`)
- "a" is for navigating to "Details" tab (v)
- "i" is for navigating to "File Info" tab
- "p" is for navigating to "File Info" tab and copying file path 
- "e" is for navigating to "Edit" tab (r)
- in edit tab:
  - "s s" is for saving current changes (v)

on performer pages (ie. `http://localhost:9999/performers/<number>/`)
- "c" navigates to "Scenes" tab (v)
- "e" when nothing is selected from active list enables Performer editing mode
  - on edit mode:
    - "s s" is for saving current changes
    - "esc esc" is for canceling current changes
- "e" when items are selected on list tab open the editing modal.
  - Currently affects:
    - "Scenes" (ie. `http://localhost:9999/performers/<number>/scenes?sortby...`)
    - "Images" (ie. `http://localhost:9999/performers/<number>/images?sortby...`)
  - WIP
    - "Galleries"
    - "Groups"
    - "Appears With" tabs opens the editing modal (works)

on tag pages (ie. `http://localhost:9999/tags/<number>/`):
- "c" should navigate to "Scenes" tab (doesnt work: instead, it navigates back the last openned Performer's scene tab?)
- "e" when nothing is selected from active list enables Tag editing mode
  - on edit mode:
    - "s s" is for saving current changes
    - "esc esc" is for canceling current changes
- "e" when items are selected on list tab open the editing modal. 
    - Currently affects:
        - "Scenes" (ie. `http://localhost:9999/tags/<number>/scenes?sortby...`)
        - "Images" (ie. `http://localhost:9999/tags/<number>/images?sortby...`)
    - WIP
        - "Galleries"
        - "Groups"



