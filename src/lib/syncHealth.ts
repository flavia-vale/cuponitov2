export type SyncLogLite = { account_id: string; started_at: string; status: string; error_message: string | null };

export type FailingAccount = { account_id: string; last_error: string | null; since: string };

/**
 * Contas cujos N últimos logs (por started_at desc) são todos 'error'.
 * `since` = início do erro mais antigo da sequência atual. Menos de N logs não conta.
 */
export function accountsFailingInARow(logs: SyncLogLite[], n = 3): FailingAccount[] {
  const byAccount = new Map<string, SyncLogLite[]>();
  for (const log of logs) {
    const list = byAccount.get(log.account_id);
    if (list) list.push(log);
    else byAccount.set(log.account_id, [log]);
  }
  const failing: FailingAccount[] = [];
  for (const [account_id, list] of byAccount) {
    const recent = [...list].sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at)).slice(0, n);
    if (recent.length < n || !recent.every(log => log.status === 'error')) continue;
    failing.push({
      account_id,
      last_error: recent[0].error_message,
      since: recent[recent.length - 1].started_at,
    });
  }
  return failing.sort((a, b) => Date.parse(a.since) - Date.parse(b.since));
}
