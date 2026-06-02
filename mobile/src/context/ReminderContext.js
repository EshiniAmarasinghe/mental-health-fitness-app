import React, { createContext, useContext, useEffect, useRef } from "react";
import { Alert } from "react-native";
import { getSleepSchedule } from "../services/authService";

const ReminderContext = createContext();

function formatTime(hour) {
  const h = Math.floor(hour);
  const min = hour % 1 === 0.5 ? "30" : "00";
  return `${String(h).padStart(2, "0")}:${min}`;
}

export function ReminderProvider({ children }) {
  const intervalRef = useRef(null);
  const alertShownRef = useRef({}); // key: schedule ID, value: boolean

  useEffect(() => {
    startChecking();
    return () => clearInterval(intervalRef.current);
  }, []);

  async function startChecking() {
    await checkReminder();
    intervalRef.current = setInterval(checkReminder, 60 * 1000);
  }

  async function checkReminder() {
    try {
      const data = await getSleepSchedule();
      const schedules = data?.sleepSchedules ?? [];

      if (schedules.length === 0) return;

      const now = new Date();
      const todayIndex = (now.getDay() + 6) % 7;
      const currentHour = now.getHours() + now.getMinutes() / 60;

      for (const schedule of schedules) {
        const {
          _id,
          bedHour,
          windDown = 60,
          activeDays = [0, 1, 2, 3, 4, 5, 6],
          reminders,
        } = schedule;

        if (!reminders) {
          alertShownRef.current[_id] = false;
          continue;
        }

        if (!activeDays.includes(todayIndex)) {
          alertShownRef.current[_id] = false;
          continue;
        }

        const reminderHour = bedHour - windDown / 60;
        const adjustedHour =
          reminderHour < 0 ? reminderHour + 24 : reminderHour;

        const isReminderTime =
          currentHour >= adjustedHour && currentHour < adjustedHour + 1 / 60;

        if (isReminderTime && !alertShownRef.current[_id]) {
          alertShownRef.current[_id] = true;
          Alert.alert(
            "Sleep Reminder",
            `Time to wind down! Your bedtime is at ${formatTime(bedHour)}.\n\nThat's ${windDown} minutes away.`,
            [
              {
                text: "Got it",
                onPress: () => {
                  alertShownRef.current[_id] = false;
                },
              },
            ],
          );
        }

        if (!isReminderTime) {
          alertShownRef.current[_id] = false;
        }
      }
    } catch (e) {
    }
  }

  return (
    <ReminderContext.Provider value={{}}>{children}</ReminderContext.Provider>
  );
}

export function useReminder() {
  return useContext(ReminderContext);
}
