#!/bin/bash
adb reverse tcp:3002 tcp:3002 && echo "OK"
adb reverse --list