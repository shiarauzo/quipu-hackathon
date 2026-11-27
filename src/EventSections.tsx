import { useEffect, useState } from "react";
import type { Language } from "./content";
import { countdownAt, eventCheckIn } from "./event";

export function CountdownSection({ language }: { language: Language }) {
  const es = language === "es";
  // Stable server/first-client markup; begin the live clock after hydration.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const clock = now === null ? null : countdownAt(now);
  const phase = clock?.phase ?? "upcoming";
  const labels = es ? ["Días", "Horas", "Minutos", "Segundos"] : ["Days", "Hours", "Minutes", "Seconds"];
  const values = clock ? [clock.days, clock.hours, clock.minutes, clock.seconds] : [null, null, null, null];
  return (
    <section id="cuenta-regresiva" className="countdown-section content-section" aria-labelledby="countdown-title">
      <div className="section-heading">
        <h2 id="countdown-title">{phase === "ended" ? (es ? "Gracias por ser parte." : "Thanks for being part of it.") : phase === "live" ? (es ? "Ya estamos aquí." : "We’re here.") : (es ? "Nos vemos en Cusco." : "See you in Cusco.")}</h2>
        <p>{es ? "Presencial o desde donde estés. Tres días para investigar el quipu con tu equipo." : "In person or wherever you are. Three days to explore the quipu with your team."}</p>
      </div>
      <div className="countdown-clock" role="timer" aria-live="off" aria-label={es ? "Tiempo hasta la acreditación" : "Time until check-in"}>
        {values.map((value, index) => <div className="countdown-unit" key={labels[index]}><span className="countdown-value">{value === null ? "—" : String(value).padStart(2, "0")}</span><span className="countdown-label">{labels[index]}</span></div>)}
      </div>
      <p className="countdown-target">{es ? "Acreditación: " : "Check-in: "}<time dateTime={eventCheckIn}>{es ? "27 de noviembre de 2026 · 17:30" : "November 27, 2026 · 17:30"}</time> · {es ? "hora de Lima (UTC−5)" : "Lima time (UTC−5)"}</p>
    </section>
  );
}

export function DatesSection({ language }: { language: Language }) {
  const es = language === "es";
  const days = es ? [
    {
      date: "2026-11-27",
      name: "Viernes 27",
      items: [
        { start: "17:30", label: "17:30-18:30", text: "Acreditación y check-in" },
        { start: "18:30", label: "18:30-19:00", text: "Inauguración y kickoff" },
        { start: "19:00", label: "19:00-19:30", text: "Corpus y modelo. Alejo Rojas" },
        { start: "19:30", label: "19:30-20:00", text: "Formación de equipos" },
        { start: "20:00", label: "20:00-20:20", text: "Snacks" },
        { start: "20:20", label: "20:20-21:00", text: "Hacking y office hours" },
        { start: "21:00", label: "21:00-21:30", text: "Checkpoint de mentoría" },
      ],
    },
    {
      date: "2026-11-28",
      name: "Sábado 28",
      items: [
        { start: "09:00", label: "09:00-09:20", text: "Apertura del día" },
        { start: "09:20", label: "09:20-10:30", text: "Bloque de hacking" },
        { start: "10:30", label: "10:30-11:00", text: "Etnohistoria del quipu. Martti Pärssinen" },
        { start: "11:00", label: "11:00-12:30", text: "Hacking y checkpoint" },
        { start: "12:30", label: "12:30-13:00", text: "Computación inka. Dhavit Prem" },
        { start: "13:00", label: "13:00-14:00", text: "Almuerzo" },
        { start: "14:00", label: "14:00-18:00", text: "Bloque de hacking" },
        { start: "18:00", label: "18:00-20:00", text: "Checkpoint de mentoría" },
        { start: "20:00", label: "20:00", text: "Cierre de sala" },
      ],
    },
    {
      date: "2026-11-29",
      name: "Domingo 29",
      items: [
        { start: "08:00", label: "08:00-09:15", text: "Ajustes finales" },
        { start: "09:15", label: "09:15", text: "Cierre de entregas" },
        { start: "09:15", label: "09:15-09:55", text: "Preparación de demos" },
        { start: "10:00", label: "10:00", text: "Inicio de pitches" },
        { start: "10:00", label: "10:00-11:00", text: "Ronda de pitches" },
        { start: "11:00", label: "11:00-11:30", text: "Deliberación del jurado" },
        { start: "11:30", label: "11:30-12:00", text: "Clausura" },
      ],
    },
  ] : [
    {
      date: "2026-11-27",
      name: "Friday 27",
      items: [
        { start: "17:30", label: "17:30-18:30", text: "Check-in" },
        { start: "18:30", label: "18:30-19:00", text: "Opening and kickoff" },
        { start: "19:00", label: "19:00-19:30", text: "Corpus and model. Alejo Rojas" },
        { start: "19:30", label: "19:30-20:00", text: "Team formation" },
        { start: "20:00", label: "20:00-20:20", text: "Snacks" },
        { start: "20:20", label: "20:20-21:00", text: "Hacking and office hours" },
        { start: "21:00", label: "21:00-21:30", text: "Mentorship checkpoint" },
      ],
    },
    {
      date: "2026-11-28",
      name: "Saturday 28",
      items: [
        { start: "09:00", label: "09:00-09:20", text: "Day opening" },
        { start: "09:20", label: "09:20-10:30", text: "Hacking block" },
        { start: "10:30", label: "10:30-11:00", text: "Ethnohistory of the quipu. Martti Pärssinen" },
        { start: "11:00", label: "11:00-12:30", text: "Hacking and checkpoint" },
        { start: "12:30", label: "12:30-13:00", text: "Inka computing. Dhavit Prem" },
        { start: "13:00", label: "13:00-14:00", text: "Lunch" },
        { start: "14:00", label: "14:00-18:00", text: "Hacking block" },
        { start: "18:00", label: "18:00-20:00", text: "Mentorship checkpoint" },
        { start: "20:00", label: "20:00", text: "Room closes" },
      ],
    },
    {
      date: "2026-11-29",
      name: "Sunday 29",
      items: [
        { start: "08:00", label: "08:00-09:15", text: "Final adjustments" },
        { start: "09:15", label: "09:15", text: "Submissions close" },
        { start: "09:15", label: "09:15-09:55", text: "Demo setup" },
        { start: "10:00", label: "10:00", text: "Pitches begin" },
        { start: "10:00", label: "10:00-11:00", text: "Pitch round" },
        { start: "11:00", label: "11:00-11:30", text: "Jury deliberation" },
        { start: "11:30", label: "11:30-12:00", text: "Closing" },
      ],
    },
  ];
  return (
    <section id="agenda" className="agenda-section content-section" data-reveal aria-labelledby="agenda-title">
      <h2 id="agenda-title" className="agenda-title">{es ? "Cronograma" : "Schedule"}</h2>
      <p className="agenda-intro">{es ? "27 al 29 de noviembre. Instituto KHIPU, Cusco y online. Hora de Lima." : "27 to 29 November. Instituto KHIPU, Cusco and online. Lima time."}</p>
      <div className="agenda-days">
        {days.map(day => (
          <article key={day.date}>
            <h3><time dateTime={day.date}>{day.name}</time></h3>
            <ol>
              {day.items.map(item => (
                <li key={`${item.label}-${item.text}`}>
                  <time dateTime={`${day.date}T${item.start}:00-05:00`}>{item.label}</time>
                  <span>{item.text}</span>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </section>
  );
}
