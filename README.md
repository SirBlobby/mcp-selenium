# MCP Selenium

[![npm version](https://img.shields.io/npm/v/@sirblob/mcp-selenium)](https://www.npmjs.com/package/@sirblob/mcp-selenium) [![npm downloads](https://img.shields.io/npm/dt/@sirblob/mcp-selenium)](https://www.npmjs.com/package/@sirblob/mcp-selenium) [![GitHub issues](https://img.shields.io/github/issues/SirBlobby/mcp-selenium)](https://github.com/SirBlobby/mcp-selenium/issues) [![License](https://img.shields.io/github/license/SirBlobby/mcp-selenium)](LICENSE)

A Model Context Protocol (MCP) server for Selenium WebDriver. It lets MCP clients such as Claude Desktop automate web browsers and inspect their network traffic with more than 90 tools.

## Contents

- [Installation](#installation)
- [Usage](#usage)
- [Supported Browsers](#supported-browsers)
- [Available Tools](#available-tools)
- [Configuration](#configuration)
- [Development](#development)
- [Troubleshooting](#troubleshooting)

## Installation

```bash
npm install @sirblob/mcp-selenium
```

```bash
pnpm install @sirblob/mcp-selenium
```

```bash
bun add @sirblob/mcp-selenium
```

To run the server with Bun instead of Node.js:

```json
{
  "mcpServers": {
    "selenium": {
      "command": "bunx",
      "args": ["--bun", "@sirblob/mcp-selenium"]
    }
  }
}
```

### Requirements

- **Node.js** 22.23.4+, 24.22.1+ or 26.12.1+
- **A supported browser** installed on the machine
- **Browser drivers** are managed automatically by Selenium

## Usage

Add to your MCP client configuration:

```json
{
  "mcpServers": {
    "selenium": {
      "command": "npx",
      "args": ["-y", "@sirblob/mcp-selenium"]
    }
  }
}
```

## Supported Browsers

| Browser | Name | Platform | Headless | Network tools | DevTools tools |
|---|---|---|---|---|---|
| Chrome | `chrome` | All | Yes | Yes | Yes |
| Edge | `edge` | All | Yes | Yes | Yes |
| Firefox | `firefox` | All | Yes | Yes | No |
| Safari | `safari` | macOS | No | No | No |
| Internet Explorer | `ie` | Windows | No | No | No |

## Available Tools

### Sessions

| Tool | Description |
|---|---|
| `start_browser` | Launches a browser with optional configuration |
| `navigate` | Navigates to a URL |
| `close_session` | Closes the current browser session |
| `get_browser_status` | Shows the current and open sessions |

### Windows and Frames

| Tool | Description |
|---|---|
| `get_window_handles` | Gets all window handles |
| `switch_to_window` | Switches to a window by handle |
| `switch_to_window_by_title` | Switches to a window by title |
| `switch_to_window_by_url` | Switches to a window by URL |
| `close_window` | Closes the current window, ending the session if it is the last one |
| `get_window_size` | Gets the window size |
| `set_window_size` | Sets the window size |
| `maximize_window` | Maximizes the window |
| `switch_to_frame` | Switches to a frame by index, id or name |
| `switch_to_default_content` | Switches back to the main document |

### Cookies

| Tool | Description |
|---|---|
| `get_cookies` | Gets all cookies |
| `add_cookie` | Adds a cookie |
| `delete_cookie` | Deletes a cookie by name |
| `delete_all_cookies` | Deletes all cookies |

### Elements

| Tool | Description |
|---|---|
| `find_element` | Finds an element |
| `click_element` | Clicks an element |
| `send_keys` | Types text into an element |
| `get_element_text` | Gets the text of an element |
| `upload_file` | Uploads a file through a file input |
| `get_element_attribute` | Gets an attribute value |
| `get_element_css_property` | Gets a CSS property value |
| `get_element_source` | Gets the HTML of an element and its children |
| `is_element_displayed` | Checks if an element is visible |
| `is_element_enabled` | Checks if an element is enabled |
| `is_element_selected` | Checks if a checkbox, radio button or option is selected |
| `highlight_element` | Draws a red border around an element |

### Mouse and Keyboard

| Tool | Description |
|---|---|
| `hover`, `hover_element` | Moves the mouse over an element |
| `drag_and_drop` | Drags one element onto another |
| `double_click` | Double clicks an element |
| `right_click` | Right clicks an element |
| `press_key` | Presses a key, such as `Enter`, `Tab` or `a` |
| `send_key_combination` | Presses keys together, such as `Control` and `c` |

### Select Elements

| Tool | Description |
|---|---|
| `select_option_by_text` | Selects an option by visible text |
| `select_option_by_value` | Selects an option by value |
| `select_option_by_index` | Selects an option by index |
| `get_select_options` | Gets all options |
| `get_selected_option` | Gets the selected option |

### Tables

| Tool | Description |
|---|---|
| `get_table_data` | Gets headers and rows |
| `get_table_cell` | Gets a cell by row and column |
| `click_table_cell` | Clicks a cell by row and column |
| `get_table_row_count` | Counts rows |
| `get_table_column_count` | Counts columns |
| `find_table_row_by_text` | Finds the row containing text |

### Lists

| Tool | Description |
|---|---|
| `get_list_items` | Gets all list items |
| `get_list_item` | Gets an item by index |
| `click_list_item` | Clicks an item by index |
| `click_list_item_by_text` | Clicks an item by text |
| `find_list_item_by_text` | Finds the index of an item by text |
| `get_list_item_count` | Counts items |
| `get_nested_lists` | Describes nested lists |
| `filter_list_items` | Filters items by text |

### Page

| Tool | Description |
|---|---|
| `take_screenshot` | Saves a screenshot to a given path or the current directory |
| `get_current_url` | Gets the current URL |
| `get_title`, `get_page_title` | Gets the page title |
| `get_page_source`, `page_source` | Gets the page HTML |
| `go_back` | Goes back in history |
| `go_forward` | Goes forward in history |
| `refresh_page` | Reloads the page |
| `execute_javascript` | Runs JavaScript |
| `execute_async_javascript` | Runs asynchronous JavaScript with a callback |

### Scrolling

| Tool | Description |
|---|---|
| `scroll_to_element` | Scrolls to an element with alignment options |
| `scroll_element_into_view` | Scrolls an element to the top or bottom of the view |
| `scroll_to_top` | Scrolls to the top |
| `scroll_to_bottom` | Scrolls to the bottom |
| `scroll_by_pixels` | Scrolls by an offset |
| `scroll_to_coordinates` | Scrolls to a position |

### XPath

| Tool | Description |
|---|---|
| `evaluate_xpath` | Evaluates an expression |
| `count_elements_by_xpath` | Counts matching elements |
| `get_xpath_text_content` | Gets the text of matching elements |
| `get_element_source_by_xpath` | Gets the HTML of matching elements |
| `find_elements_by_xpath` | Finds multiple elements |
| `get_element_attribute_by_xpath` | Gets an attribute value |
| `click_element_by_xpath_text` | Clicks an element containing text |
| `find_element_by_xpath_attribute` | Finds an element by attribute |
| `find_element_by_xpath_index` | Finds an element by position in the matches |
| `find_parent_element` | Finds the parent of an element |
| `find_sibling_element` | Finds a sibling of an element |
| `get_element_xpath` | Gets the XPath of an element |
| `get_elements_xpath` | Gets the XPath of every matching element |

### Network Capture

Chrome, Edge and Firefox.

| Tool | Description |
|---|---|
| `start_network_capture` | Starts recording requests and responses |
| `stop_network_capture` | Stops recording |
| `get_network_logs` | Gets recorded traffic, filtered by URL, method or status |
| `get_response_body` | Gets the response body of a captured request |
| `clear_network_logs` | Clears recorded traffic |

The last 1000 requests are kept.

### Network Control

Chrome, Edge and Firefox.

| Tool | Description |
|---|---|
| `add_network_rule` | Blocks, mocks or changes headers of matching requests |
| `list_network_rules` | Lists active rules |
| `remove_network_rule` | Removes a rule |
| `set_auth_credentials` | Answers HTTP authentication prompts |
| `set_cache_behavior` | Enables or bypasses the browser cache |

Mock an API response:

```json
{
  "action": "mock",
  "urlContains": "/api/users",
  "statusCode": 200,
  "headers": { "content-type": "application/json" },
  "body": "[]"
}
```

### DevTools

Chrome and Edge.

| Tool | Description |
|---|---|
| `execute_cdp_command` | Runs a Chrome DevTools Protocol command |
| `set_network_conditions` | Simulates offline, latency or limited bandwidth |
| `clear_network_conditions` | Removes simulated conditions |

## Configuration

### Browser Options

Passed to `start_browser`:

```json
{
  "browser": "chrome",
  "options": {
    "headless": true,
    "arguments": ["--window-size=1920,1080"],
    "networking": true
  }
}
```

| Option | Browsers | Description |
|---|---|---|
| `headless` | Chrome, Edge, Firefox | Runs without a visible window |
| `arguments` | Chrome, Edge, Firefox, IE | Extra command line arguments |
| `networking` | Chrome, Edge, Firefox | Enables WebDriver BiDi for network tools (default: true) |
| `technologyPreview` | Safari | Uses Safari Technology Preview |
| `edgePath` | IE | Path to `msedge.exe` to run IE mode in Edge |

Common arguments for Chrome and Edge:

| Argument | Description |
|---|---|
| `--window-size=width,height` | Sets the initial window size |
| `--disable-web-security` | Disables CORS restrictions |
| `--disable-dev-shm-usage` | Avoids shared memory limits |
| `--no-sandbox` | Disables the sandbox, useful in containers |
| `--disable-gpu` | Disables GPU acceleration |

### Locator Strategies

| Strategy | Example value |
|---|---|
| `id` | `myElement` |
| `css` | `div.class-name` |
| `xpath` | `//div[@class='example']` |
| `name` | `username` |
| `tag` | `input` |
| `class` | `class-name` |

### Timeouts

Element tools wait up to 10000 ms by default. `evaluate_xpath`, `count_elements_by_xpath`, `get_xpath_text_content` and `get_element_source_by_xpath` only wait when `timeout` is given.

```json
{
  "by": "id",
  "value": "submit-button",
  "timeout": 15000
}
```

## Development

```bash
npm install
npm run build
```

Point your MCP client at the local build:

```json
{
  "mcpServers": {
    "selenium": {
      "command": "node",
      "args": ["/path/to/mcp-selenium/dist/bin/mcp-selenium.js"]
    }
  }
}
```

### Project Structure

```
bin/               command line entry point
src/
  server.ts        server startup and shutdown
  core/            sessions, locators, schemas, tool helpers
  browsers/        browser launchers
  network/         network capture and interception
  types/           type declarations
  actions/         tool definitions
    session/       browser, window, cookies
    elements/      element, interaction, select, table, list
    page/          page, script, scroll
    xpath/         evaluate, search, generate
    network/       capture, rules, DevTools
```

## Troubleshooting

- **Driver not found**: check that the browser is installed; Selenium downloads the driver
- **Permission errors on Linux**: install the browser packages, such as `chromium` or `firefox`
- **Timeout errors**: increase `timeout` for slow pages
- **Network tools fail**: start the browser with `networking` enabled, using Chrome, Edge or Firefox
- **Safari**: enable Allow Remote Automation in the Develop menu
- **Internet Explorer**: tools that run page scripts may fail, because the IE engine does not support modern JavaScript

## License

MIT License, see [LICENSE](LICENSE).

## Acknowledgements

Inspired by [@angiejones/mcp-selenium](https://github.com/angiejones/mcp-selenium)
