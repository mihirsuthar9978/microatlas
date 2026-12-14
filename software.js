const software = [];
// Licence model; free unless listed. Fritzing asks a small download fee; vendor FPGA tools have free editions.
const paidTools = "Altium Designer|OrCAD X|Allegro X|Siemens Xpedition|PSpice|NI Multisim|Proteus Design Suite|MATLAB|Simulink|Embedded Coder|Stateflow|LabVIEW|Questa|IAR Embedded Workbench".split("|");
const tierTools = "Keil MDK / µVision|Edge Impulse|EasyEDA|Autodesk Fusion Electronics|Flux|Wokwi|AMD Vivado|AMD Vitis|Altera Quartus Prime|Lattice Radiant|Microchip Libero SoC|SEGGER Ozone|SEGGER SystemView|PlatformIO|Fritzing".split("|");
const cost = (n) => (paidTools.includes(n) ? "Paid" : tierTools.includes(n) ? "Free tier + paid" : "Free");
function addSoftware(f, rows) {
  for (const [n, task, target, note, use, site] of rows) {
    software.push({ kind: "Software", f, n, task, target, note, use, site, cost: cost(n) });
  }
}

addSoftware("Firmware IDEs", [
  ["Arduino IDE", "Edit and upload sketches", "Arduino board cores", "Manage libraries and boards, compile C++ sketches and monitor serial output.", "EIR", "www.arduino.cc/en/software/"],
  ["PlatformIO", "Firmware development", "Multiple MCU families", "Manage frameworks, libraries and build environments in one project.", "EIR", "platformio.org/"],
  ["Visual Studio Code", "Editor and debugger", "Extension-based toolchains", "Combine a vendor extension or Cortex-Debug with a compiler and debug server.", "EIRAL", "code.visualstudio.com/"],
  ["STM32CubeIDE", "C/C++ development", "STM32", "Build firmware and inspect registers during on-target debugging.", "EIR", "www.st.com/en/development-tools/stm32cubeide.html"],
  ["Keil MDK / µVision", "Firmware development", "Arm Cortex-M", "Manage device packs, compile projects and debug embedded C/C++.", "EIR", "www.keil.com/"],
  ["IAR Embedded Workbench", "Compile and debug", "Architecture-specific editions", "Select an edition for the target MCU and use the integrated C-SPY debugger.", "ER", "www.iar.com/"],
  ["MPLAB X IDE", "Firmware development", "Microchip PIC, AVR, SAM", "Develop projects with XC compilers and supported programming probes.", "EIR", "www.microchip.com/en-us/tools-resources/develop/mplab-x-ide"],
  ["Code Composer Studio", "Compile and debug", "Texas Instruments MCUs and DSPs", "Develop control and signal processing applications with TI device support.", "EIR", "www.ti.com/tool/CCSTUDIO"],
  ["MCUXpresso IDE", "Firmware development", "NXP MCUs", "Import SDK examples and debug supported NXP targets.", "EIR", "www.nxp.com/mcuxpresso"],
  ["Renesas e² studio", "Compile and debug", "Renesas MCUs and MPUs", "Develop device projects with Renesas configuration and debug tools.", "EIR", "www.renesas.com/en/software-tool/e-studio"],
  ["Simplicity Studio", "Wireless development", "Silicon Labs devices", "Configure radio examples and inspect embedded network behavior.", "EI", "www.silabs.com/developer-tools/simplicity-studio"],
  ["Thonny", "Python development", "MicroPython and CircuitPython", "Edit files on supported boards and interact with the REPL.", "EI", "thonny.org/"],
]);
addSoftware("SDKs & configuration", [
  ["STM32CubeMX", "Pin and clock planning", "STM32", "Resolve pin conflicts and generate initialization code.", "EIR", "www.st.com/en/development-tools/stm32cubemx.html"],
  ["ESP-IDF", "Firmware SDK", "Espressif ESP32 series", "Configure components, build applications and monitor serial logs with idf.py.", "EIR", "docs.espressif.com/projects/esp-idf/"],
  ["nRF Connect SDK", "Wireless firmware SDK", "Nordic Semiconductor", "Build Zephyr-based Bluetooth, Thread and cellular applications.", "EI", "www.nordicsemi.com/Products/Development-software/nRF-Connect-SDK"],
  ["Raspberry Pi Pico SDK", "C/C++ firmware SDK", "RP2040 and RP2350", "Access peripherals and programmable I/O from CMake projects.", "EIR", "www.raspberrypi.com/documentation/microcontrollers/"],
  ["TI SysConfig", "Peripheral configuration", "TI devices", "Generate configuration files for pins, peripherals and software components.", "EIR", "www.ti.com/tool/SYSCONFIG"],
  ["STM32Cube.AI", "Model deployment", "STM32", "Analyze memory needs and convert supported neural networks for inference.", "EA", "www.st.com/en/embedded-software/x-cube-ai.html"],
  ["Edge Impulse", "Embedded machine learning", "MCUs and Linux devices", "Collect sensor data, train a model and export a deployment library.", "EIRA", "www.edgeimpulse.com/"],
]);
addSoftware("RTOS & embedded Linux", [
  ["FreeRTOS", "Real-time kernel", "Microcontrollers", "Schedule tasks and exchange data with queues and task notifications.", "EIR", "www.freertos.org/"],
  ["Zephyr", "Real-time operating system", "MCUs and embedded SoCs", "Configure drivers, networking and board support with devicetree and Kconfig.", "EIR", "www.zephyrproject.org/"],
  ["Eclipse ThreadX", "Real-time kernel", "Embedded processors", "Build multithreaded firmware with optional middleware for storage and networking.", "EIR", "threadx.io/"],
  ["Apache NuttX", "Real-time operating system", "MCUs and embedded processors", "Use POSIX-style APIs and a shell on constrained targets.", "EIR", "nuttx.apache.org/"],
  ["RT-Thread", "Real-time operating system", "MCUs and IoT devices", "Combine a real-time kernel with packages and device drivers.", "EI", "www.rt-thread.io/"],
  ["MicroPython", "Python runtime", "Supported MCU ports", "Prototype drivers and interact with hardware through a Python prompt.", "EIR", "micropython.org/"],
  ["CircuitPython", "Python runtime", "Supported development boards", "Iterate on hardware projects with Python files and device libraries.", "EIR", "circuitpython.org/"],
  ["Yocto Project", "Linux distribution build", "Embedded Linux boards", "Compose reusable layers and BitBake recipes into custom images.", "IRAL", "www.yoctoproject.org/"],
  ["Buildroot", "Linux system build", "Embedded Linux boards", "Generate a cross toolchain, kernel and root filesystem from a configuration.", "IRL", "buildroot.org/"],
  ["U-Boot", "Bootloader", "Embedded SoCs", "Initialize supported hardware and load Linux from local storage or a network.", "EL", "docs.u-boot.org/"],
  ["ROS 2", "Robotics middleware", "Robot computers", "Connect nodes using topics, services and actions.", "RAL", "docs.ros.org/"],
  ["micro-ROS", "Robotics middleware", "MCU nodes", "Bridge resource-constrained firmware to a ROS 2 application.", "ER", "micro.ros.org/"],
]);
addSoftware("Schematic & PCB design", [
  ["KiCad", "Schematic and PCB layout", "Printed circuit boards", "Capture circuits, route copper, run design checks and export Gerbers.", "EIR", "www.kicad.org/"],
  ["Altium Designer", "Electronic design automation", "Multilayer PCBs", "Manage schematics, routing constraints and manufacturing outputs in one project.", "EIR", "www.altium.com/altium-designer"],
  ["EasyEDA", "Schematic and PCB layout", "Prototype boards", "Design circuits using a browser editor and integrated component library.", "EIR", "easyeda.com/"],
  ["Autodesk Fusion Electronics", "ECAD and mechanical design", "Boards and enclosures", "Check PCB fit against a 3D enclosure during layout.", "ER", "www.autodesk.com/products/fusion-360/electronics"],
  ["OrCAD X", "Schematic and PCB design", "Printed circuit boards", "Develop schematics and transfer connectivity into board layout.", "E", "www.cadence.com/"],
  ["Allegro X", "PCB implementation", "Complex high speed boards", "Manage electrical constraints and dense interconnect routing.", "EA", "www.cadence.com/"],
  ["Siemens Xpedition", "PCB engineering", "Multiboard electronics", "Coordinate design rules, routing and collaboration across boards.", "E", "eda.sw.siemens.com/"],
  ["LibrePCB", "Schematic and PCB layout", "Printed circuit boards", "Create board projects with reusable component and footprint libraries.", "E", "librepcb.org/"],
  ["Fritzing", "Prototype documentation", "Breadboards and PCBs", "Document a breadboard assembly and develop a corresponding schematic.", "EIR", "fritzing.org/"],
  ["Flux", "Collaborative PCB design", "Browser-based electronics projects", "Share circuit designs and review schematic and layout changes.", "EI", "www.flux.ai/"],
]);
addSoftware("Circuit & system simulation", [
  ["LTspice", "SPICE simulation", "Analog and power circuits", "Inspect transient waveforms and frequency response before layout.", "E", "www.analog.com/ltspice"],
  ["ngspice", "SPICE simulation", "Analog and mixed signal circuits", "Run netlists from scripts or through an integrated schematic editor.", "E", "ngspice.sourceforge.io/"],
  ["PSpice", "Circuit simulation", "Analog and mixed signal designs", "Evaluate component models and circuit behavior across parameter sweeps.", "E", "www.pspice.com/"],
  ["NI Multisim", "Interactive circuit simulation", "Analog and digital circuits", "Measure simulated circuits with virtual instruments.", "E", "www.ni.com/"],
  ["Proteus Design Suite", "Firmware and circuit simulation", "Supported MCU models", "Run compiled firmware against virtual peripherals in a schematic.", "EIR", "www.labcenter.com/"],
  ["Wokwi", "Online MCU simulation", "Arduino, ESP32, Pico and other models", "Prototype firmware with virtual sensors, displays and a logic analyzer.", "EIR", "wokwi.com/"],
  ["Tinkercad Circuits", "Browser simulation", "Breadboard and Arduino projects", "Experiment with basic circuits and Arduino sketches.", "E", "www.tinkercad.com/circuits"],
  ["SimulIDE", "Interactive simulation", "Circuits and supported MCUs", "Combine basic electronics with simulated microcontroller projects.", "E", "simulide.com/"],
  ["Renode", "System emulation", "MCU and SoC platforms", "Run firmware on modeled hardware and automate multi-device scenarios.", "EIR", "renode.io/"],
  ["QEMU", "Machine emulation", "Supported CPU and board models", "Boot operating systems or execute firmware against supported virtual machines.", "EL", "www.qemu.org/"],
  ["Falstad Circuit Simulator", "Interactive simulation", "Analog and digital circuits", "Visualize current flow and voltage changes directly in a browser.", "E", "www.falstad.com/circuit/"],
]);
addSoftware("Model-based design", [
  ["MATLAB", "Algorithm development", "Signals, data and control", "Analyze captured data and prototype numerical algorithms.", "ERA", "www.mathworks.com/products/matlab.html"],
  ["Simulink", "Block diagram simulation", "Dynamic systems", "Model plant behavior and evaluate a controller before deployment.", "ER", "www.mathworks.com/products/simulink.html"],
  ["Embedded Coder", "C/C++ generation", "Embedded processors", "Generate optimized implementation code from MATLAB and Simulink designs.", "ER", "www.mathworks.com/products/embedded-coder.html"],
  ["Stateflow", "State machine design", "Event-driven logic", "Model transitions, decision logic and operating modes graphically.", "ER", "www.mathworks.com/products/stateflow.html"],
  ["LabVIEW", "Graphical programming", "Instrumentation and test systems", "Build acquisition, hardware control and measurement interfaces.", "ER", "www.ni.com/labview/"],
  ["Scilab / Xcos", "Numerical and block simulation", "Control systems", "Prototype a controller and simulate continuous or discrete dynamics.", "ER", "www.scilab.org/"],
  ["GNU Octave", "Numerical computing", "Signals and algorithms", "Run matrix calculations and graph logged sensor data.", "ERA", "octave.org/"],
]);
addSoftware("FPGA & HDL design", [
  ["AMD Vivado", "RTL implementation", "Supported AMD FPGAs and SoCs", "Synthesize HDL, constrain timing and generate a bitstream.", "ERA", "www.amd.com/en/products/software/adaptive-socs-and-fpgas/vivado.html"],
  ["AMD Vitis", "Embedded application development", "AMD adaptive platforms", "Build processor applications and hardware acceleration workflows.", "EAL", "www.amd.com/en/products/software/adaptive-socs-and-fpgas/vitis.html"],
  ["Altera Quartus Prime", "FPGA implementation", "Altera / Intel FPGAs", "Compile logic, assign pins and analyze timing.", "EA", "www.altera.com/"],
  ["Lattice Radiant", "FPGA implementation", "Supported Lattice FPGAs", "Map logic and inspect device utilization and timing.", "E", "www.latticesemi.com/"],
  ["Microchip Libero SoC", "FPGA implementation", "Microchip FPGAs and SoCs", "Integrate IP blocks, synthesize HDL and program devices.", "E", "www.microchip.com/"],
  ["Yosys", "RTL synthesis", "Verilog designs", "Transform logic into a netlist for a supported implementation flow.", "E", "yosyshq.net/yosys/"],
  ["nextpnr", "Place and route", "Supported FPGA families", "Place netlist cells and route connections on the target architecture.", "E", "github.com/YosysHQ/nextpnr"],
  ["Verilator", "HDL simulation and lint", "Verilog and SystemVerilog", "Compile RTL into a model for C++ or SystemC simulation.", "E", "verilator.org/"],
  ["Icarus Verilog", "HDL simulation", "Verilog testbenches", "Compile and run digital logic simulations with vvp.", "E", "steveicarus.github.io/iverilog/"],
  ["GHDL", "HDL simulation", "VHDL designs", "Analyze, elaborate and run VHDL testbenches.", "E", "ghdl.github.io/ghdl/"],
  ["GTKWave", "Waveform viewing", "VCD and FST traces", "Inspect digital signals and timing from HDL simulations.", "E", "gtkwave.github.io/gtkwave/"],
  ["Questa", "RTL verification", "VHDL and SystemVerilog", "Simulate designs and inspect testbench behavior and coverage.", "E", "eda.sw.siemens.com/"],
]);
addSoftware("Debug, flash & trace", [
  ["GNU GDB", "Source debugging", "Native and remote targets", "Set breakpoints and inspect stacks, variables and registers.", "ERL", "sourceware.org/gdb/"],
  ["OpenOCD", "Debug server and flashing", "Supported JTAG and SWD targets", "Bridge a hardware probe to GDB and program flash memory.", "ERL", "openocd.org/"],
  ["pyOCD", "Debug server and flashing", "Arm Cortex-M", "Use Python tools and supported probes to program and debug MCUs.", "EI", "pyocd.io/"],
  ["SEGGER Ozone", "Source debugging", "Supported J-Link targets", "Load an executable and correlate source instructions with target state.", "ER", "www.segger.com/products/development-tools/ozone-j-link-debugger/"],
  ["SEGGER SystemView", "Execution tracing", "Instrumented firmware", "Visualize interrupts, task switches and event durations.", "ER", "www.segger.com/products/development-tools/systemview/"],
  ["STM32CubeProgrammer", "Flash programming", "STM32", "Program memory through a supported probe or bootloader interface.", "EI", "www.st.com/en/development-tools/stm32cubeprog.html"],
  ["esptool", "Flash programming", "Espressif chips", "Read device information and write firmware images over serial.", "EI", "docs.espressif.com/projects/esptool/"],
  ["AVRDUDE", "Flash programming", "AVR microcontrollers", "Transfer firmware with a supported programmer or bootloader.", "E", "github.com/avrdudes/avrdude"],
  ["Saleae Logic 2", "Logic analysis", "Saleae analyzers", "Capture digital signals and decode SPI, I2C and UART transactions.", "EIR", "www.saleae.com/"],
  ["sigrok / PulseView", "Logic analysis", "Supported capture devices", "Display sampled signals and apply protocol decoders.", "EIR", "sigrok.org/"],
  ["Wireshark", "Packet analysis", "Network captures", "Inspect packet timing and decode network protocols in recorded traffic.", "IRL", "www.wireshark.org/"],
  ["can-utils", "CAN tools", "Linux SocketCAN", "Record and display CAN frames during bench development.", "ERL", "github.com/linux-can/can-utils"],
]);
addSoftware("Build & firmware testing", [
  ["Arm GNU Toolchain", "Cross compilation", "Arm processors", "Compile firmware with GCC and inspect ELF files using binutils.", "ERL", "developer.arm.com/Tools%20and%20Software/GNU%20Toolchain"],
  ["LLVM / Clang", "Compilation and analysis", "Multiple architectures", "Compile C and C++ and generate diagnostics for the selected target.", "EL", "clang.llvm.org/"],
  ["SDCC", "C cross compiler", "8051, STM8 and other small MCUs", "Compile code for constrained processors with specialized memory spaces.", "E", "sdcc.sourceforge.net/"],
  ["CMake", "Build configuration", "C and C++ projects", "Describe build targets and select a cross compiler with a toolchain file.", "ERL", "cmake.org/"],
  ["Unity (ThrowTheSwitch)", "C unit testing", "Firmware modules", "Run small assertion-based tests on a host or target.", "E", "www.throwtheswitch.org/unity"],
  ["Ceedling", "Automated C testing", "C firmware projects", "Coordinate Unity tests and CMock dependencies from a project configuration.", "E", "www.throwtheswitch.org/ceedling"],
  ["Cppcheck", "Static analysis", "C and C++ source", "Find suspicious code paths and portability issues before hardware runs.", "EL", "cppcheck.sourceforge.io/"],
]);
