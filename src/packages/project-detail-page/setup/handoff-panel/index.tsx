'use client';

import { detailPageStyles } from '@/components/detail-page-styles';
import { useAppDispatch, useAppSelector } from '@/store';
import { SetupStagesBuilderActions } from '@/store/builders/setupStagesBuilder';
import { loadSetupHandoffThunk, trySetupHandoffEndpointThunk } from '@/store/thunks/setup-stages';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

/**
 * Call from your laptop (web ADR 027): base URL, header, sample curls, exposed endpoints, warnings,
 * and an opt-in Try form that sends one call through the main gateway. Never shows secret values.
 */
export const HandoffPanel = () => {
  const dispatch = useAppDispatch();
  const currentProject = useAppSelector((s) => s.currentProject);
  const handoff = useAppSelector((s) => s.setupHandoffs[s.currentProject.id]);
  const builder = useAppSelector((s) => s.setupStagesBuilder);

  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text);
  };

  return (
    <section className={detailPageStyles.panel}>
      <div className={detailPageStyles.panelHeader}>
        <div>
          <p className={detailPageStyles.panelTitle}>Call from your laptop</p>
          <p className={detailPageStyles.panelSubtitle}>Every call goes through the studio main gateway with the gate secret header.</p>
        </div>
        <button
          type="button"
          className={detailPageStyles.secondaryButton}
          disabled={builder.handoffStatus === 'loading'}
          onClick={() => void dispatch(loadSetupHandoffThunk(currentProject.id))}
        >
          {builder.handoffStatus === 'loading' ? 'Loading…' : 'Refresh'}
        </button>
      </div>
      <div className={`${detailPageStyles.panelBody} ${styles.body}`}>
        {builder.handoffError ? <p className={detailPageStyles.errorText}>{builder.handoffError}</p> : null}
        {!handoff ? (
          <p className={styles.muted}>{builder.handoffStatus === 'loading' ? 'Loading…' : 'Not loaded yet.'}</p>
        ) : (
          <>
            {handoff.warnings.length > 0 ? (
              <ul className={styles.warnings}>
                {handoff.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            ) : null}

            <dl className={styles.facts}>
              <dt className={detailPageStyles.fieldLabel}>Base URL</dt>
              <dd className={styles.mono}>{handoff.baseUrl ?? 'Unknown'}</dd>
              <dt className={detailPageStyles.fieldLabel}>Paths</dt>
              <dd className={styles.mono}>{handoff.urlPattern}</dd>
              <dt className={detailPageStyles.fieldLabel}>Header</dt>
              <dd className={styles.mono}>{handoff.header}: $DISPATCHER_GATE_SECRET</dd>
              <dt className={detailPageStyles.fieldLabel}>Secret</dt>
              <dd className={styles.text}>{handoff.secretSource}</dd>
            </dl>

            {handoff.sampleCurls.map((curl) => (
              <div key={curl} className={styles.curlRow}>
                <code className={styles.curl}>{curl}</code>
                <button type="button" className={detailPageStyles.secondaryButton} onClick={() => copy(curl)}>
                  Copy
                </button>
              </div>
            ))}

            <div>
              <p className={detailPageStyles.sectionTitle}>Exposed endpoints ({handoff.endpoints.length})</p>
              <ul className={styles.endpoints}>
                {handoff.endpoints.map((endpoint) => (
                  <li key={endpoint.id}>
                    <button
                      type="button"
                      className={styles.endpoint}
                      onClick={() => {
                        dispatch(SetupStagesBuilderActions.setTryMethod(endpoint.method));
                        dispatch(SetupStagesBuilderActions.setTryPath(endpoint.path));
                      }}
                    >
                      <span className={styles.method}>{endpoint.method}</span>
                      <span className={styles.mono}>{endpoint.path}</span>
                      <span className={styles.muted}>{endpoint.summary}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.tryBox}>
              <p className={detailPageStyles.sectionTitle}>Try it (sends a real call; a POST can change data)</p>
              <div className={styles.tryRow}>
                <select
                  className={styles.select}
                  value={builder.tryMethod}
                  onChange={(e) => dispatch(SetupStagesBuilderActions.setTryMethod(e.target.value))}
                >
                  {METHODS.map((method) => (
                    <option key={method}>{method}</option>
                  ))}
                </select>
                <input
                  className={detailPageStyles.textInput}
                  value={builder.tryPath}
                  placeholder={`/${currentProject.id}/api/...`}
                  onChange={(e) => dispatch(SetupStagesBuilderActions.setTryPath(e.target.value))}
                />
                <button
                  type="button"
                  className={detailPageStyles.primaryButton}
                  disabled={builder.tryStatus === 'loading' || !builder.tryPath.trim()}
                  onClick={() => void dispatch(trySetupHandoffEndpointThunk(currentProject.id))}
                >
                  {builder.tryStatus === 'loading' ? 'Sending…' : 'Send'}
                </button>
              </div>
              {builder.tryMethod !== 'GET' && builder.tryMethod !== 'DELETE' ? (
                <textarea
                  className={`${detailPageStyles.textInput} ${styles.textarea}`}
                  value={builder.tryBody}
                  placeholder='{"text": "..."}'
                  onChange={(e) => dispatch(SetupStagesBuilderActions.setTryBody(e.target.value))}
                />
              ) : null}
              {builder.tryError ? <p className={detailPageStyles.errorText}>{builder.tryError}</p> : null}
              {builder.tryResult ? (
                <div>
                  <p className={builder.tryResult.ok ? detailPageStyles.successText : detailPageStyles.errorText}>
                    {builder.tryResult.status ?? 'No response'} {builder.tryResult.error ?? ''}
                  </p>
                  <pre className={styles.response}>{builder.tryResult.body}</pre>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

const styles = {
  body: `flex flex-col gap-4`,
  muted: `text-xs text-gray-500`,
  text: `text-xs text-gray-800`,
  mono: `text-xs font-mono text-gray-900 break-all`,
  warnings: `list-disc pl-5 text-xs text-amber-700 flex flex-col gap-1`,
  facts: `grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1.5 items-baseline`,
  curlRow: `flex items-start gap-2`,
  curl: `flex-1 text-xs font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1.5 break-all`,
  endpoints: `mt-1 flex flex-col max-h-64 overflow-y-auto border border-gray-200 rounded`,
  endpoint: `w-full flex items-baseline gap-2 px-2 py-1 text-left hover:bg-gray-50 cursor-pointer`,
  method: `w-14 shrink-0 text-[10px] font-semibold text-gray-600`,
  tryBox: `flex flex-col gap-2`,
  tryRow: `flex items-center gap-2`,
  select: `rounded border border-gray-300 bg-white px-2 py-1.5 text-xs`,
  textarea: `min-h-20`,
  response: `max-h-72 overflow-auto text-xs font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1.5 whitespace-pre-wrap break-all`,
};
