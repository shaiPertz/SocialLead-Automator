import PlatformSelector from "./PlatformSelector.jsx";
import CharCounter from "./CharCounter.jsx";
import AiPolishButton from "./AiPolishButton.jsx";
import SubmitButton from "./SubmitButton.jsx";
import PolishPreview from "./PolishPreview.jsx";
import { PLATFORM_KEYS } from "../../lib/platformConfig.js";

export default function Composer({ state, dispatch, aiPolish, onSubmit, submitDisabled }) {
  const activePlatforms = PLATFORM_KEYS.filter((key) => state.platforms[key]);

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3.5 px-6 pt-5">
        <div className="text-base font-semibold text-ink">פוסט חדש</div>
        <PlatformSelector
          platforms={state.platforms}
          previewPlatform={state.previewPlatform}
          dispatch={dispatch}
        />
      </div>

      <textarea
        value={state.content}
        onChange={(e) => dispatch({ type: "SET_CONTENT", text: e.target.value })}
        placeholder="על מה נדבר היום? כתוב פעם אחת, פרסם לכל הערוצים…"
        className="min-h-[184px] w-full resize-none bg-transparent px-6 py-[22px] text-lg leading-[1.7] text-ink outline-none placeholder:text-slate-500"
      />

      <PolishPreview aiPolish={aiPolish} />

      <div className="flex flex-wrap items-center justify-between gap-3.5 border-t border-white/[0.08] px-6 py-4">
        <div className="flex items-center gap-3">
          <AiPolishButton
            content={state.content}
            platforms={activePlatforms}
            previewPlatform={state.previewPlatform}
            aiPolish={aiPolish}
          />
          {aiPolish.remaining != null && (
            <span className="text-[12px] text-slate-400">נותרו {aiPolish.remaining}</span>
          )}
          <CharCounter content={state.content} previewPlatform={state.previewPlatform} />
        </div>
        <SubmitButton onClick={onSubmit} disabled={submitDisabled} loading={state.status === "submitting"} />
      </div>
    </div>
  );
}
