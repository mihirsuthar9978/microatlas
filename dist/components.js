// Each row lists the part, what it senses or does, its interface, a selection note and use tags.
const components = [];
function addParts(kind, f, rows) {
  for (const [n, role, port, note, use] of rows) {
    components.push({ kind, f, n, role, port, note, use });
  }
}

addParts("Sensor", "Temperature & humidity", [
  ["DHT11", "Temperature and humidity", "Single-wire digital", "Basic indoor room monitoring with slow updates.", "EI"],
  ["DHT22 / AM2302", "Temperature and humidity", "Single-wire digital", "Wider measurement range than the DHT11.", "EI"],
  ["AHT20", "Temperature and humidity", "I²C", "Compact digital sensor for room monitors.", "EI"],
  ["SHT31", "Temperature and humidity", "I²C", "Includes a heater to help clear condensation.", "EI"],
  ["SHT40", "Temperature and humidity", "I²C", "Low power option for battery weather stations.", "EI"],
  ["Si7021", "Temperature and humidity", "I²C", "Factory calibrated readings for indoor logging.", "EI"],
  ["DS18B20", "Contact temperature", "1-Wire", "Unique addresses allow multiple probes on one bus.", "EI"],
  ["LM35", "Temperature", "Analog", "Linear output of 10 mV per degree Celsius.", "E"],
  ["TMP36", "Temperature", "Analog", "Offset output supports subzero readings.", "E"],
  ["MCP9808", "Temperature", "I²C", "Programmable temperature alerts for enclosures.", "EI"],
  ["10 kΩ NTC thermistor", "Temperature", "Resistive", "Match the conversion curve to the thermistor.", "E"],
  ["PT100 with MAX31865", "RTD temperature", "SPI", "Platinum probe for contact measurements.", "EI"],
  ["K-type with MAX6675", "Thermocouple temperature", "Read-only SPI", "High temperature probe with cold junction compensation.", "E"],
  ["MLX90614", "Infrared temperature", "SMBus / PWM", "Non-contact surface readings depend on emissivity.", "EIR"],
  ["AMG8833", "Thermal image", "I²C", "8 × 8 infrared array for heat maps.", "EIRA"],
  ["MLX90640", "Thermal image", "I²C", "32 × 24 infrared array for thermal imaging.", "EIRA"],
]);
addParts("Sensor", "Weather & pressure", [
  ["BMP180", "Pressure and temperature", "I²C", "Estimate relative altitude from changes in air pressure.", "EI"],
  ["BMP280", "Pressure and temperature", "I²C / SPI", "Barometer for weather stations and altitude logging.", "EIR"],
  ["BMP390", "Pressure and temperature", "I²C / SPI", "Track small altitude changes on mobile robots.", "EIR"],
  ["BME280", "Humidity, pressure and temperature", "I²C / SPI", "Combines three weather measurements on one chip.", "EI"],
  ["BME680", "Climate and gas resistance", "I²C / SPI", "Tracks changes in air quality alongside humidity and pressure.", "EI"],
  ["MS5837-30BA", "Fluid pressure and temperature", "I²C", "Estimate underwater depth using fluid density.", "EIR"],
  ["Tipping bucket rain gauge", "Rainfall", "Switch pulses", "Convert tip counts using the gauge calibration.", "EI"],
  ["Cup anemometer with reed switch", "Wind speed", "Switch pulses", "Count rotations over a fixed time interval.", "EI"],
]);
addParts("Sensor", "Distance & presence", [
  ["HC-SR04", "Ultrasonic distance", "Trigger / echo", "Check the echo level before using a 3.3 V input.", "ER"],
  ["JSN-SR04T", "Ultrasonic distance", "Trigger / echo", "Remote sealed transducer for tank level measurements.", "EIR"],
  ["A02YYUW", "Ultrasonic distance", "UART", "Serial ranging with a sealed probe.", "EIR"],
  ["VL53L0X", "Laser time of flight", "I²C", "Single zone distance measurement for small robots.", "ER"],
  ["VL53L1X", "Laser time of flight", "I²C", "Adjustable region of interest for narrower targets.", "ER"],
  ["VL53L5CX", "Multizone distance", "I²C", "Up to 8 × 8 ranging zones for depth maps.", "ERA"],
  ["TFmini Plus", "LiDAR distance", "UART / I²C", "Single beam rangefinder for mobile platforms.", "ER"],
  ["Sharp GP2Y0A21YK", "Infrared distance", "Analog", "Nonlinear output over a nominal 10–80 cm range.", "ER"],
  ["TCRT5000", "Infrared reflectance", "Phototransistor", "Detect line markings or nearby reflective surfaces.", "ER"],
  ["HC-SR501", "PIR motion", "Digital", "Detect changes in infrared radiation from moving people.", "EI"],
  ["AM312", "PIR motion", "Digital", "Compact motion detector for battery projects.", "EI"],
  ["RCWL-0516", "Microwave motion", "Digital", "Doppler motion module for automatic lighting.", "EI"],
  ["LD2410", "mmWave presence", "UART / digital", "Reports moving and stationary presence.", "EI"],
]);
addParts("Sensor", "Motion & orientation", [
  ["MPU-6050", "6-axis IMU", "I²C", "Accelerometer and gyroscope for balance and tilt.", "EIR"],
  ["MPU-9250", "9-axis IMU", "I²C / SPI", "Combines acceleration, angular rate and magnetic field.", "ER"],
  ["ICM-20948", "9-axis IMU", "I²C / SPI", "Motion tracking with a three-axis compass.", "ER"],
  ["BNO055", "Fused orientation", "I²C / UART", "Onboard fusion provides quaternions and Euler angles.", "ER"],
  ["BNO085", "Fused orientation", "I²C / SPI / UART", "Rotation vectors for gesture and orientation tracking.", "ERA"],
  ["BMI270", "6-axis IMU", "I²C / SPI", "Wearable motion and activity sensing.", "EIR"],
  ["LSM6DS3", "6-axis IMU", "I²C / SPI", "Motion interrupts and step counting.", "EIR"],
  ["ADXL345", "3-axis acceleration", "I²C / SPI", "Digital tilt and vibration measurements.", "EIR"],
  ["ADXL335", "3-axis acceleration", "Analog XYZ", "Separate analog output for each axis.", "ER"],
  ["LIS3DH", "3-axis acceleration", "I²C / SPI", "Low power wake-up and tap detection.", "EIR"],
  ["QMC5883L", "Magnetic heading", "I²C", "Compass readings need calibration near magnetic materials.", "ER"],
  ["SW-420 module", "Vibration", "Digital", "Adjustable threshold for vibration events.", "EI"],
  ["SW-520D", "Tilt", "Switch", "Ball switch for simple orientation changes.", "ER"],
  ["NEO-6M GPS", "Position and time", "UART", "Read NMEA position fixes outdoors.", "EIR"],
]);
addParts("Sensor", "Light & vision", [
  ["GL5528 LDR", "Ambient light", "Resistive", "Photoresistor for relative brightness measurements.", "EI"],
  ["BH1750", "Illuminance", "I²C", "Digital lux readings for lighting automation.", "EI"],
  ["TSL2591", "Ambient and infrared light", "I²C", "Two channels cover a wide brightness range.", "EI"],
  ["VEML7700", "Illuminance", "I²C", "Adjust gain and integration time for low light.", "EI"],
  ["LTR390", "UV and ambient light", "I²C", "Switch between ultraviolet and visible light measurements.", "EI"],
  ["TCS34725", "RGB color", "I²C", "Clear channel and IR filter for color sorting.", "ERA"],
  ["TCS3200", "RGB color", "Frequency", "Pulse frequency represents selected color intensity.", "ER"],
  ["APDS-9960", "Gesture, color and proximity", "I²C", "Recognize hand swipes at short range.", "ER"],
  ["OV7670", "VGA camera", "Parallel / SCCB", "Requires a parallel capture interface or FIFO module.", "ERA"],
  ["OV2640", "2 MP camera", "Parallel / SCCB", "Onboard JPEG compression for embedded vision.", "EIRA"],
  ["IMX219 camera module", "8 MP camera", "MIPI CSI-2", "Check connector and host driver support.", "LRA"],
]);
addParts("Sensor", "Air quality & gas", [
  ["MQ-2 module", "Smoke and combustible gases", "Analog / threshold", "Heated element responds to multiple gases.", "EI"],
  ["MQ-3 module", "Alcohol vapor", "Analog / threshold", "Relative vapor response varies with calibration.", "EI"],
  ["MQ-4 module", "Methane response", "Analog / threshold", "Heated resistive gas sensor for experiments.", "EI"],
  ["MQ-7", "Carbon monoxide response", "Resistive", "Requires a timed heater cycle for measurement.", "EI"],
  ["MQ-135 module", "Air quality trends", "Analog / threshold", "Broad gas response cannot isolate CO₂.", "EI"],
  ["SGP30", "TVOC and equivalent CO₂", "I²C", "Reports an estimated CO₂ equivalent from gas readings.", "EI"],
  ["SGP40", "VOC response", "I²C", "Use a VOC index algorithm to interpret raw readings.", "EI"],
  ["SCD30", "CO₂, temperature and humidity", "I²C / UART", "NDIR carbon dioxide measurement for ventilation.", "EI"],
  ["SCD41", "CO₂, temperature and humidity", "I²C", "Photoacoustic carbon dioxide sensing.", "EI"],
  ["MH-Z19B", "CO₂ concentration", "UART / PWM", "NDIR module for indoor carbon dioxide logging.", "EI"],
  ["PMS5003", "Particulate matter", "UART", "Laser scattering estimates PM1, PM2.5 and PM10.", "EI"],
  ["SDS011", "Particulate matter", "UART / PWM", "Fan-assisted PM2.5 and PM10 measurements.", "EI"],
]);
addParts("Sensor", "Water & soil", [
  ["Capacitive soil moisture v1.2", "Soil moisture", "Analog", "Calibrate dry and wet readings in the target soil.", "EI"],
  ["YL-69 with comparator", "Soil conductivity", "Analog / digital", "Exposed resistive probes can corrode over time.", "EI"],
  ["YF-S201", "Water flow", "Hall pulses", "Calibrate pulses per litre for the installed plumbing.", "EI"],
  ["Float level switch", "Liquid level", "Switch", "Detect when a tank reaches a set level.", "EI"],
  ["Analog pH probe kit", "Acidity", "Analog", "Requires a probe amplifier and buffer calibration.", "EI"],
  ["Analog TDS module", "Dissolved solids estimate", "Analog", "Estimates dissolved solids from conductivity.", "EI"],
  ["SEN0189", "Turbidity", "Analog / digital", "Optical measurement of water cloudiness.", "EI"],
  ["Rain detection plate module", "Surface wetness", "Analog / digital", "Detect water droplets on a conductive plate.", "EI"],
]);
addParts("Sensor", "Force & position", [
  ["Load cell with HX711", "Weight and force", "Clock / data", "Calibrate the strain gauge bridge with a known load.", "EIR"],
  ["FSR 402", "Contact force", "Resistive", "Thin pressure pad for grip detection.", "ER"],
  ["Flex sensor", "Bending", "Resistive", "Resistance changes as the strip bends.", "ER"],
  ["KY-040", "Rotary encoder", "Quadrature", "Incremental rotary input with a push switch.", "ER"],
  ["AS5600", "Magnetic angle", "I²C / analog / PWM", "Contactless shaft angle with a diametric magnet.", "ER"],
  ["A3144", "Magnetic switch", "Open collector", "Count passing magnets for wheel speed.", "ER"],
  ["Reed switch", "Magnetic proximity", "Switch", "Passive door or window contact.", "EI"],
  ["Lever limit switch", "End of travel", "Switch", "Mechanical homing reference for moving axes.", "ER"],
  ["TTP223", "Capacitive touch", "Digital", "Single touch pad for buttons behind a cover.", "EI"],
  ["MPR121", "Capacitive touch", "I²C", "Up to twelve touch electrodes.", "E"],
  ["Dual-axis thumb joystick", "Stick position", "Analog XY / switch", "Two potentiometers and a push button.", "ER"],
]);
addParts("Sensor", "Electrical", [
  ["ACS712", "AC or DC current", "Analog", "Hall sensor with several current range variants.", "EI"],
  ["INA219", "Current, voltage and power", "I²C", "High-side shunt monitor for DC loads.", "EI"],
  ["INA226", "Current, voltage and power", "I²C", "Programmable averaging and alert output.", "EI"],
  ["INA3221", "Three-channel power monitoring", "I²C", "Monitor shunt and bus voltage on three rails.", "EI"],
  ["SCT-013", "AC current", "Analog", "Split-core transformer with model-specific output.", "EI"],
]);
addParts("Sensor", "Sound & biometrics", [
  ["INMP441", "Digital microphone", "I²S", "Capture audio for embedded speech recognition.", "EIA"],
  ["MAX9814 module", "Microphone", "Analog", "Automatic gain control for varying sound levels.", "EIA"],
  ["MAX4466 module", "Microphone", "Analog", "Adjustable microphone preamplifier gain.", "EIA"],
  ["KY-038", "Sound level", "Analog / threshold", "Detect claps and other sudden sounds.", "EI"],
  ["MAX30102", "Optical pulse waveform", "I²C", "Red and infrared channels for wearable experiments.", "EI"],
  ["AD8232 module", "Biopotential waveform", "Analog", "Single-lead ECG front end for signal processing experiments.", "E"],
  ["R307", "Fingerprint", "UART", "Optical reader with onboard template matching.", "EI"],
]);

addParts("Actuator", "Servo motors", [
  ["SG90", "Micro positional servo", "RC servo pulses", "Lightweight plastic gears for small linkages.", "ER"],
  ["MG90S", "Micro positional servo", "RC servo pulses", "Metal gears for compact robot joints.", "ER"],
  ["MG995", "Positional servo", "RC servo pulses", "Standard size metal gear servo for linkages.", "ER"],
  ["MG996R", "Positional servo", "RC servo pulses", "Check stall current when sizing the servo supply.", "ER"],
  ["DS3218", "Digital positional servo", "RC servo pulses", "Check the travel angle of the selected variant.", "ER"],
  ["FS90R", "Continuous rotation servo", "RC servo pulses", "Pulse width controls speed and direction instead of angle.", "ER"],
  ["Dynamixel XL430-W250-T", "Smart servo", "Half-duplex TTL serial", "Addressable joint with position and load feedback.", "ERL"],
  ["Feetech STS3215", "Serial bus servo", "Half-duplex TTL serial", "Daisy-chain joints and read position feedback.", "ERL"],
]);
addParts("Actuator", "DC & brushless motors", [
  ["130 brushed DC motor", "Continuous rotation", "DC motor driver", "Small direct drive motor for lightweight mechanisms.", "ER"],
  ["TT yellow gearmotor", "Geared rotation", "H-bridge", "Plastic gearbox for two-wheel robot chassis.", "ER"],
  ["N20 metal gearmotor", "Geared rotation", "H-bridge", "Compact gearbox available in many speed ratios.", "ER"],
  ["BO gearmotor", "Geared rotation", "H-bridge", "Low speed drive for small wheeled robots.", "ER"],
  ["JGA25-370 encoder motor", "Geared rotation", "H-bridge / encoder", "Use encoder feedback for closed loop speed control.", "ER"],
  ["JGB37-520", "Geared rotation", "H-bridge", "Larger metal gearbox for mobile platforms.", "ER"],
  ["775 brushed DC motor", "High speed rotation", "Power motor driver", "Size the driver for startup and stall current.", "ER"],
  ["A2212 BLDC motor", "Brushless rotation", "Compatible ESC", "Match the speed constant and load to the controller.", "ER"],
  ["4-wire PWM fan", "Airflow", "PWM / tachometer", "Variable speed cooling with speed feedback.", "EI"],
]);
addParts("Actuator", "Stepper motors", [
  ["28BYJ-48 unipolar", "Geared stepping", "ULN2003 phase driver", "Compact low speed mechanism with gearbox backlash.", "ER"],
  ["NEMA 8 bipolar stepper", "Indexed rotation", "Current-limited stepper driver", "Small frame for compact instruments.", "ER"],
  ["NEMA 14 bipolar stepper", "Indexed rotation", "Current-limited stepper driver", "Compact motion stage or extruder drive.", "ER"],
  ["NEMA 17 bipolar stepper", "Indexed rotation", "Current-limited stepper driver", "Common printer axis motor. Frame size alone does not specify torque.", "ER"],
  ["NEMA 23 bipolar stepper", "Indexed rotation", "Current-limited stepper driver", "Check rated phase current for larger motion stages.", "ER"],
]);
addParts("Actuator", "Linear & magnetic", [
  ["DC lead screw actuator", "Linear extension", "Reversing motor driver", "Choose stroke, travel speed and rated thrust together.", "ER"],
  ["Lead screw stepper", "Indexed linear travel", "Stepper driver", "Screw lead determines travel per revolution.", "ER"],
  ["Push-pull solenoid", "Short linear stroke", "Coil driver", "Check the rated duty cycle and return spring.", "ER"],
  ["Latching solenoid", "Bistable linear motion", "Pulse driver", "Retains position between control pulses.", "EI"],
  ["Holding electromagnet", "Magnetic attraction", "Coil driver", "Holding force depends on contact area and air gap.", "ER"],
  ["Pneumatic cylinder", "Linear extension", "Directional air valve", "Requires a compatible compressed air supply.", "R"],
]);
addParts("Actuator", "Pumps & valves", [
  ["Mini submersible DC pump", "Water circulation", "DC pump driver", "For small reservoirs and tabletop fountains.", "EI"],
  ["Peristaltic dosing pump", "Metered liquid transfer", "Motor driver", "Only the replaceable tube contacts the liquid.", "EIR"],
  ["DC diaphragm pump", "Fluid transfer", "DC pump driver", "Match the diaphragm material to the fluid.", "EI"],
  ["Mini vacuum pump", "Air suction", "Motor driver", "For suction cup grippers and small vacuum systems.", "ER"],
  ["Normally closed solenoid valve", "On/off flow", "Coil driver", "Closes when unpowered. Check minimum pressure differential.", "EI"],
  ["Motorized ball valve", "Flow isolation", "Model-specific motor control", "Slower travel for automated irrigation systems.", "EI"],
  ["Proportional solenoid valve", "Variable flow", "Current controller", "Modulate valve opening with coil current.", "ER"],
]);
addParts("Actuator", "Switching", [
  ["Single-channel relay module", "Contact switching", "Digital input", "Check input polarity and contact ratings.", "EI"],
  ["Latching relay", "Retained switching", "Pulse driver", "Holds contact state without continuous coil power.", "EI"],
  ["Reed relay", "Signal switching", "Coil driver", "Sealed magnetic contacts for small signals.", "E"],
  ["DC solid state relay", "Electronic switching", "Logic input", "Check output polarity, leakage and heat dissipation.", "EI"],
]);
addParts("Actuator", "Sound & haptics", [
  ["Active buzzer module", "Fixed tone", "Digital input", "Built-in oscillator for simple audible alerts.", "EI"],
  ["Passive piezo buzzer", "Variable tone", "Audio waveform", "Change the drive frequency to play different notes.", "ER"],
  ["Mini dynamic speaker", "Audio playback", "Audio amplifier", "Match impedance and power to the amplifier.", "EIA"],
  ["Coin vibration motor", "Haptic vibration", "DC motor driver", "Flat eccentric rotating mass motor for wearables.", "EI"],
  ["Linear resonant actuator", "Haptic vibration", "LRA driver", "Resonant feedback for short tactile effects.", "E"],
]);
addParts("Actuator", "Thermal", [
  ["TEC1-12706 Peltier module", "Heat transfer", "Current-controlled DC", "Requires heat removal from the hot side.", "EI"],
  ["PTC heating element", "Self-regulating heat", "Power switch", "Resistance increases as the element warms.", "EI"],
  ["Cartridge heater", "Contact heating", "Power controller", "Use temperature feedback and independent thermal protection.", "E"],
]);
