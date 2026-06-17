import Toggle from "../../components/ui/Toggle.jsx";
import DateTimePicker from "./DateTimePicker.jsx";

export default function ScheduleField({ scheduledAt, dispatch }) {
  const enabled = Boolean(scheduledAt);

  return (
    <div className="glass-card flex flex-col gap-3 p-5">
      <Toggle
        id="schedule-toggle"
        checked={enabled}
        onChange={(next) =>
          dispatch({
            type: "SET_SCHEDULED_AT",
            value: next ? new Date().toISOString() : null,
          })
        }
        label="תזמן פרסום מאוחר יותר"
      />
      {enabled && (
        <DateTimePicker
          value={scheduledAt}
          onChange={(iso) => dispatch({ type: "SET_SCHEDULED_AT", value: iso })}
        />
      )}
    </div>
  );
}
