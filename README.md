# Line follower

A small robot that keeps a black line between its two sensors, and stops at the finish.

**[Try it in your browser](https://nodenexus.github.io/LineFollower/)**

[![Line follower, shown in its browser demo](https://nodenexus.github.io/LineFollower/preview.png)](https://nodenexus.github.io/LineFollower/)

## What it does

- Follows a dark line on a light floor with two infrared sensors.
- Turns towards the sensor that touches the line.
- Drives straight over crossing lines and stops on a black patch.
- Waits two seconds after power-on, so you can put it down.

## Parts

- Arduino Uno
- Two infrared line sensors with digital output
- L298N motor driver
- Two DC gear motors, wheels and a chassis
- Battery pack

## Wiring

| Part | Pin | Board | Note |
|---|---|---|---|
| Left sensor | OUT | D2 |  |
| Right sensor | OUT | D3 |  |
| L298N | IN1, IN2 | D4, D5 | left motor |
| L298N | IN3, IN4 | D6, D7 | right motor |
| L298N | ENA, ENB | D9, D10 | remove the two jumpers first |

The battery goes to the L298N. Join its ground to the Arduino ground.

## Build it

1. Open `LineFollower.ino` in the Arduino IDE, choose the board **Arduino Uno** and upload.
2. Mount the sensors on either side of the line, a little wider apart than the line itself.
3. Turn the small screw on each sensor until its light changes between floor and line.
4. For a finish, put down a black patch about as long as a sheet of paper.

It needs no extra libraries.

## Settings

At the top of `LineFollower.ino`:

| Setting | Default | What it does |
|---|---|---|
| `ON_LINE` | HIGH | Use `LOW` if your sensors read low over black. |
| `CRUISE`, `TURN` | 150, 130 | Motor speeds, 0 to 255. |
| `FINISH_MS` | 400 | Both sensors on black for this long means the finish. |

## Tested

The sketch compiles for the **Arduino Uno** (arduino:avr 1.8.8), and GitHub compiles it again on every push. The code was rewritten in December 2026 and has not run on a real board since. Check the wiring and try it without a load first.

## Good to know

- Two sensors cannot follow a hairpin. Keep every curve wider than the robot.
- It swings a little on straights. More sensors and a PID loop would smooth that out.

## Licence

[MIT](LICENSE)
