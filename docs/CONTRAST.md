# Contrast pairs

Every pair below is computed on the rendered token values from `site/styles.css`
with the WCAG 2.1 relative luminance formula. Text pairs meet 4.5:1 or better,
and the strong rule and focus ring meet 3:1 or better.

The decorative hairline `--border` (`#D8D8CF` light, `#2E322E` dark) sits under
3:1 on purpose: it separates blocks and never carries meaning alone. Status is
always carried by the word and the symbol as well as the colour.

## Light tokens

| Pair | Tokens | Ratio |
|---|---|---|
| Body text on surface | `--text` on `--surface` | 17.19:1 |
| Body text on raised | `--text` on `--surface-raised` | 17.97:1 |
| Body text on ledger | `--text` on `--surface-ledger` | 16.15:1 |
| Muted text on surface | `--text-muted` on `--surface` | 7.19:1 |
| Muted text on ledger | `--text-muted` on `--surface-ledger` | 6.76:1 |
| Action label on action | `--action-text` on `--action` | 6.77:1 |
| Action label on hover | `--action-text` on `--action-hover` | 8.57:1 |
| Action link on surface | `--action` on `--surface` | 6.47:1 |
| Focus ring on surface | `--focus` on `--surface` | 6.47:1 |
| Strong rule on surface | `--border-strong` on `--surface` | 17.19:1 |
| Disabled label on disabled fill | `--action-disabled-text` on `--action-disabled-bg` | 6.0:1 |
| PASS chip label on tint | `--status-pass` on 10% tint over ledger | 4.65:1 |
| FAIL chip label on tint | `--status-fail` on 10% tint over ledger | 5.03:1 |
| PASS chip label on ledger | `--status-pass` on `--surface-ledger` | 5.35:1 |
| FAIL chip label on ledger | `--status-fail` on `--surface-ledger` | 5.87:1 |
| WARN chip label on ledger | `--status-warn` on `--surface-ledger` | 5.32:1 |
| INFO chip label on ledger | `--status-info` on `--surface-ledger` | 6.05:1 |

## Dark tokens

| Pair | Tokens | Ratio |
|---|---|---|
| Body text on surface | `--text` on `--surface` | 16.74:1 |
| Body text on raised | `--text` on `--surface-raised` | 15.73:1 |
| Body text on ledger | `--text` on `--surface-ledger` | 16.19:1 |
| Muted text on surface | `--text-muted` on `--surface` | 9.41:1 |
| Muted text on ledger | `--text-muted` on `--surface-ledger` | 9.1:1 |
| Action label on action | `--action-text` on `--action` | 8.75:1 |
| Action label on hover | `--action-text` on `--action-hover` | 10.6:1 |
| Action link on surface | `--action` on `--surface` | 9.01:1 |
| Focus ring on surface | `--focus` on `--surface` | 9.01:1 |
| Strong rule on surface | `--border-strong` on `--surface` | 16.74:1 |
| Disabled label on disabled fill | `--action-disabled-text` on `--action-disabled-bg` | 6.78:1 |
| PASS chip label on tint | `--status-pass` on 10% tint over ledger | 9.74:1 |
| FAIL chip label on tint | `--status-fail` on 10% tint over ledger | 8.63:1 |
| PASS chip label on ledger | `--status-pass` on `--surface-ledger` | 10.45:1 |
| FAIL chip label on ledger | `--status-fail` on `--surface-ledger` | 9.1:1 |
| WARN chip label on ledger | `--status-warn` on `--surface-ledger` | 11.57:1 |
| INFO chip label on ledger | `--status-info` on `--surface-ledger` | 10.08:1 |
