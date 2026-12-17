import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  TrendingUp,
} from "lucide-react";
import EmptyState from "../components/EmptyState";
import PageHeader from "../components/PageHeader";
import type { BusinessOutcome, DecisionActivity } from "../types";

type OutcomeDraft = Pick<BusinessOutcome, "decision" | "result" | "lesson">;

type OutcomeLearningProps = {
  decisions: DecisionActivity[];
  outcomes: BusinessOutcome[];
  currentDecision: string;
  onSaveOutcome: (outcome: OutcomeDraft) => void;
};

function OutcomeLearning({
  decisions,
  outcomes,
  currentDecision,
  onSaveOutcome,
}: OutcomeLearningProps) {
  const [decision, setDecision] = useState(currentDecision);
  const [result, setResult] = useState("");
  const [lesson, setLesson] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const submitOutcome = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!decision.trim() || !result.trim() || !lesson.trim()) {
      setError("Enter the decision, actual outcome, and lesson learned.");
      return;
    }

    onSaveOutcome({
      decision: decision.trim(),
      result: result.trim(),
      lesson: lesson.trim(),
    });
    setResult("");
    setLesson("");
    setError("");
    setSaved(true);
  };

  const decisionSuggestions = Array.from(
    new Set(decisions.map((item) => item.decision)),
  );

  return (
    <section>
      <PageHeader
        eyebrow="LEARN"
        title="Outcome & Learning"
        description="Compare what you expected with what actually happened, and capture a new lesson."
        icon={Lightbulb}
      />

      <form className="panel outcome-panel" onSubmit={submitOutcome} noValidate>
        <div className="panel-heading">
          <div>
            <h3>Record an actual business outcome</h3>
            <p>Capture the result and the lesson for future decisions.</p>
          </div>
          <div className="outcome-icon">
            <TrendingUp size={20} />
          </div>
        </div>

        <label htmlFor="outcome-decision">Decision <span aria-hidden="true">*</span></label>
        <input
          id="outcome-decision"
          value={decision}
          onChange={(event) => {
            setDecision(event.target.value);
            setError("");
            setSaved(false);
          }}
          list="decision-suggestions"
          placeholder="Describe or select the decision"
          required
          aria-required="true"
          aria-invalid={Boolean(error && !decision.trim())}
        />
        <datalist id="decision-suggestions">
          {decisionSuggestions.map((suggestion) => (
            <option value={suggestion} key={suggestion} />
          ))}
        </datalist>

        <label htmlFor="outcome-result">What actually happened? <span aria-hidden="true">*</span></label>
        <textarea
          id="outcome-result"
          rows={4}
          value={result}
          onChange={(event) => {
            setResult(event.target.value);
            setError("");
            setSaved(false);
          }}
          placeholder="Describe the actual result. For example: We received more orders than expected, but delivery delays increased..."
          required
          aria-required="true"
          aria-invalid={Boolean(error && !result.trim())}
        />

        <label htmlFor="outcome-lesson">What did you learn? <span aria-hidden="true">*</span></label>
        <textarea
          id="outcome-lesson"
          rows={3}
          value={lesson}
          onChange={(event) => {
            setLesson(event.target.value);
            setError("");
            setSaved(false);
          }}
          placeholder="What will you repeat or change next time?"
          required
          aria-required="true"
          aria-invalid={Boolean(error && !lesson.trim())}
        />

        {error && <p className="form-error" role="alert">{error}</p>}
        {saved && (
          <p className="form-notice" role="status">
            Outcome and lesson recorded in this demo session.
          </p>
        )}

        <button className="primary-button" type="submit">
          <CheckCircle2 size={16} /> Record outcome
        </button>
      </form>

      <div className="outcome-history">
        <div className="section-heading">
          <div>
            <h3>Saved outcomes &amp; lessons</h3>
            <p>Records from this app session.</p>
          </div>
          <span className="demo-label">DEMO DATA</span>
        </div>

        {outcomes.length === 0 ? (
          <EmptyState
            icon={Lightbulb}
            title="No outcomes recorded yet"
            description="Record what happened and what you learned to start building an outcome history."
          />
        ) : (
          <div className="outcome-list">
            {outcomes.map((item) => (
              <article className="panel outcome-record" key={item.id}>
                <div className="outcome-record-heading">
                  <div>
                    <span className="outcome-record-label">DECISION</span>
                    <h4>{item.decision}</h4>
                  </div>
                  <time>{item.date}</time>
                </div>
                <div className="outcome-observation">
                  <strong>What happened</strong>
                  <p>{item.result}</p>
                </div>
                <div className="lesson-box">
                  <Lightbulb size={17} aria-hidden="true" />
                  <p><strong>Lesson learned:</strong> {item.lesson}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="learning-flow">
        <div><span>01</span><strong>Decision</strong><small>What you planned</small></div>
        <ChevronRight size={18} aria-hidden="true" />
        <div><span>02</span><strong>Outcome</strong><small>What happened</small></div>
        <ChevronRight size={18} aria-hidden="true" />
        <div><span>03</span><strong>New lesson</strong><small>What you learned</small></div>
        <ChevronRight size={18} aria-hidden="true" />
        <div><span>04</span><strong>Improvement</strong><small>Better next decision</small></div>
      </div>
    </section>
  );
}

export default OutcomeLearning;
