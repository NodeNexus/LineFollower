/*
 * Arduino line follower
 * Two IR sensors straddle a black line. When one of them sees the line, the
 * robot has drifted the other way, so it steers towards that sensor.
 */
const byte LEFT_SENSOR = 2, RIGHT_SENSOR = 3;
const byte LEFT_FWD = 4, LEFT_REV = 5, RIGHT_FWD = 6, RIGHT_REV = 7;
const byte LEFT_SPEED = 9, RIGHT_SPEED = 10;  // L298N ENA and ENB, with their jumpers removed

const byte ON_LINE = HIGH;  // most IR modules read HIGH over black. Swap to LOW if yours differ.
const byte CRUISE = 150, TURN = 130;
const unsigned long FINISH_MS = 400;  // both sensors on black this long means a finish bar

// Speeds run from -255 (full reverse) to 255 (full forward).
void drive(int left, int right) {
  digitalWrite(LEFT_FWD, left > 0);
  digitalWrite(LEFT_REV, left < 0);
  digitalWrite(RIGHT_FWD, right > 0);
  digitalWrite(RIGHT_REV, right < 0);
  analogWrite(LEFT_SPEED, abs(left));
  analogWrite(RIGHT_SPEED, abs(right));
}

void setup() {
  pinMode(LEFT_SENSOR, INPUT);
  pinMode(RIGHT_SENSOR, INPUT);
  const byte outputs[] = {LEFT_FWD, LEFT_REV, RIGHT_FWD, RIGHT_REV, LEFT_SPEED, RIGHT_SPEED};
  for (byte pin : outputs) pinMode(pin, OUTPUT);
  drive(0, 0);
  delay(2000);  // time to put it down
}

void loop() {
  static unsigned long bothSince = 0;
  const bool left = digitalRead(LEFT_SENSOR) == ON_LINE;
  const bool right = digitalRead(RIGHT_SENSOR) == ON_LINE;

  if (left && right) {  // a crossing passes quickly, a finish bar does not
    if (bothSince == 0) bothSince = millis();
    if (millis() - bothSince > FINISH_MS) drive(0, 0);
    else drive(CRUISE, CRUISE);
    return;
  }
  bothSince = 0;
  if (left) drive(-TURN, TURN);
  else if (right) drive(TURN, -TURN);
  else drive(CRUISE, CRUISE);
}
