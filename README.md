# Indus Microatlas

Browse and compare 163 development boards, 105 sensors, 47 actuators,
106 communication protocols and interfaces, and 90 embedded software tools.
Search by name, function, interface or target, then filter by category, family and use.
Chat with Indus for board suggestions and catalog lookups. Component entries cover common
models and module types and do not include seller prices or stock information.

Open any item from its card, chat result or comparison heading for a full-screen view.
Tick **Select** on items, then use **Compare selection** for a side-by-side table or
**Wiring diagram** for a build check (GPIO budget, voltage and ADC warnings) and a
default-pin wiring diagram between one board and the selected sensors and actuators.
Software entries show whether a tool is free, has a free tier, or is paid.
For full circuits, see the companion project [Indus Wirelab](https://mihirsuthar9978.github.io/wirelab/).
Back or Escape returns to the previous view. The moon/sun button switches the
site theme, starting with the system preference and saving your choice locally
when browser storage is available.

Everything lives in `dist/` and needs no build step: open `dist/index.html` or serve the folder.

- `boards.js`: board data (`boards`) and photo mapping (`photos`, which keeps each photo's author and license)
- `components.js`: sensor and actuator families. Each row contains a name, function, interface or control method, selection note and use tags (E embedded, I IoT, R robotics, A AI/vision, L Linux).
- `protocols.js`: communication families with layer or role, underlying link, description and use tags.
- `software.js`: design tools, frameworks and runtimes with task, target, description, use tags and website.
- `app.js`: catalog, filters, sorting, item detail view and the compare dialog
- `check.js`: build check (pin budget, logic-level and ADC warnings)
- `wiring.js`: wiring diagram with default pin maps per board family
- `advisor.js`: local chat and board matching. Try “Wi-Fi board under ₹1,000”, then “20 GPIO” or “compare them”. Enter sends, Shift+Enter adds a line. New chat clears the conversation and board requirements. Messages stay in memory until reset or reload.
- `style.css`, `fonts/`: styles and self-hosted fonts (Nunito Sans, JetBrains Mono)
- `photos/`: board, part and brand images

## Component references

- [Adafruit I²C device list](https://learn.adafruit.com/i2c-addresses/the-list)
- [Seeed Grove module interfaces](https://wiki.seeedstudio.com/Codecraft_Grove_Compatible_List/)
- [Pololu motors and gearboxes](https://www.pololu.com/category/22/motors-and-gearboxes)
- [Adafruit motor and solenoid guide](https://learn.adafruit.com/use-dc-stepper-servo-motor-solenoid-rp2040-pico/solenoids)

Check the exact module datasheet for pinout, voltage levels and driver requirements.

## Protocol and software references

The catalog includes physical interfaces and network stacks alongside application
protocols. Entries describe common configurations. Check the relevant standard and
target requirements when selecting a particular implementation.

- [Zephyr peripheral APIs](https://docs.zephyrproject.org/latest/hardware/peripherals/index.html)
- [Modbus specifications](https://www.modbus.org/modbus-specifications)
- [OpenThread networking stack](https://openthread.io/)
- [ST development tools](https://www.st.com/en/development-tools/stm32-software-development-tools.html)
- [KiCad](https://www.kicad.org/)
- [MathWorks Embedded Coder](https://www.mathworks.com/products/embedded-coder.html)

## Catalog images

`dist/media.js` maps catalog names to an image, a source link, credit text and
an optional caption. Entries marked “Related” show a named alternative. Treat
images as visual references and use the actual device datasheet for pinouts.

Local files include board images from the Zephyr project (see
`dist/photos/Zephyr-LICENSE.txt`), breakout photos from Adafruit repositories,
LD2410 and ROBOTIS images, and monochrome brand marks from Simple Icons.
The cards link to the source for each addition. Wikimedia Commons file pages
include authors and licenses. Online images from Commons and supplier sites
load on demand and fall back to illustrations when unavailable. Brand marks
belong to their respective owners.
