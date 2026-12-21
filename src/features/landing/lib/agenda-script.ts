export const subjects = {
  calc: { label: "landingDemoCalc", color: "bg-secondary-soft text-secondary" },
  phys: { label: "landingDemoPhys", color: "bg-success-soft text-success" },
  prog: { label: "landingDemoProg", color: "bg-accent-soft text-accent-strong" },
};

interface PreviewDay {
  shortKey: string;
  longKey: string;
  date: number;
  tasks: { time: string; title: string; subject: keyof typeof subjects }[];
}

/** Semana ficticia de la portada. Los horarios y las tareas son de solo lectura. */
export const week: PreviewDay[] = [
  {
    shortKey: "landingPreviewMon",
    longKey: "landingPreviewMonLong",
    date: 14,
    tasks: [
      { time: "08:00", title: "landingDemoTask1", subject: "calc" },
      { time: "10:30", title: "landingDemoTask6", subject: "phys" },
      { time: "16:00", title: "landingDemoTask2", subject: "prog" },
    ],
  },
  {
    shortKey: "landingPreviewTue",
    longKey: "landingPreviewTueLong",
    date: 15,
    tasks: [
      { time: "09:00", title: "landingDemoTask3", subject: "phys" },
      { time: "13:00", title: "landingDemoTask4", subject: "prog" },
      { time: "18:00", title: "landingDemoTask5", subject: "calc" },
    ],
  },
  {
    shortKey: "landingPreviewWed",
    longKey: "landingPreviewWedLong",
    date: 16,
    tasks: [
      { time: "07:30", title: "landingDemoTask7", subject: "calc" },
      { time: "14:00", title: "landingDemoTask8", subject: "prog" },
      { time: "20:00", title: "landingDemoTask9", subject: "phys" },
    ],
  },
  {
    shortKey: "landingPreviewThu",
    longKey: "landingPreviewThuLong",
    date: 17,
    tasks: [
      { time: "08:00", title: "landingDemoTask10", subject: "prog" },
      { time: "11:00", title: "landingDemoTask11", subject: "calc" },
      { time: "15:30", title: "landingDemoTask12", subject: "phys" },
    ],
  },
  {
    shortKey: "landingPreviewFri",
    longKey: "landingPreviewFriLong",
    date: 18,
    tasks: [
      { time: "10:00", title: "landingDemoTask13", subject: "calc" },
      { time: "11:30", title: "landingDemoTask14", subject: "phys" },
      { time: "13:00", title: "landingDemoTask15", subject: "prog" },
    ],
  },
];

export const totalTasks = week.reduce((sum, day) => sum + day.tasks.length, 0);

// Un paso para leer cada día y otro por cada tarea que se completa. El último
// se alarga para dejar ver la semana terminada antes de volver al lunes.
export const frames = week.flatMap((day, dayIndex) => {
  const previousTasks = week.slice(0, dayIndex).reduce((sum, item) => sum + item.tasks.length, 0);
  return Array.from({ length: day.tasks.length + 1 }, (_, done) => {
    const weeklyDone = previousTasks + done;
    const dayEdge = done === 0 || done === day.tasks.length;
    return {
      day,
      dayIndex,
      done,
      weeklyDone,
      duration: weeklyDone === totalTasks ? 3800 : dayEdge ? 2100 : 1500,
    };
  });
});
