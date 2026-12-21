import { env } from '../config/env.js';

const MSG91_FLOW_API = 'https://control.msg91.com/api/v5/flow/';

function formatMobile(to: string): string {
  const cleaned = to.replace(/\D/g, '').replace(/^0+/, '');
  return cleaned.startsWith('91') ? cleaned : `91${cleaned}`;
}

function formatRupees(paise: number): string {
  return (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function sendFlow(
  flowId: string,
  mobile: string,
  variables: Record<string, string>,
): Promise<void> {
  if (env.SMS_ENABLED !== 'true' || !env.MSG91_AUTH_KEY) {
    console.log(`[SMS-DISABLED] Flow: ${flowId}, To: ${mobile}, Vars:`, variables);
    return;
  }

  if (!flowId) {
    console.warn(`[SMS-SKIP] No flow ID configured for this message type`);
    return;
  }

  const formattedMobile = formatMobile(mobile);

  try {
    const res = await fetch(MSG91_FLOW_API, {
      method: 'POST',
      headers: {
        'authkey': env.MSG91_AUTH_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        flow_id: flowId,
        sender: env.MSG91_SENDER_ID ?? 'BHGWCS',
        short_url: '0',
        recipients: [
          {
            mobiles: formattedMobile,
            ...variables,
          },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`[SMS-ERROR] MSG91 response ${res.status}: ${text}`);
    } else {
      console.log(`[SMS-SENT] Flow: ${flowId}, To: ${formattedMobile}`);
    }
  } catch (err) {
    console.error(`[SMS-ERROR] Failed to send to ${formattedMobile}:`, err);
  }
}

export function sendDeposit(
  mobile: string, memberName: string, accountNumber: string,
  amountPaise: number, balancePaise: number,
): void {
  void sendFlow(env.MSG91_FLOW_DEPOSIT ?? '', mobile, {
    VAR1: memberName,
    VAR2: formatRupees(amountPaise),
    VAR3: accountNumber,
    VAR4: formatRupees(balancePaise),
  });
}

export function sendWithdrawal(
  mobile: string, memberName: string, accountNumber: string,
  amountPaise: number, balancePaise: number,
): void {
  void sendFlow(env.MSG91_FLOW_WITHDRAWAL ?? '', mobile, {
    VAR1: memberName,
    VAR2: formatRupees(amountPaise),
    VAR3: accountNumber,
    VAR4: formatRupees(balancePaise),
  });
}

export function sendMemberRegistered(
  mobile: string, memberName: string, membershipNumber: string,
): void {
  void sendFlow(env.MSG91_FLOW_MEMBER_REGISTERED ?? '', mobile, {
    VAR1: memberName,
    VAR2: membershipNumber,
  });
}

export function sendAccountOpened(
  mobile: string, memberName: string, accountNumber: string,
  productName?: string,
): void {
  void sendFlow(env.MSG91_FLOW_ACCOUNT_OPENED ?? '', mobile, {
    VAR1: memberName,
    VAR2: productName ?? 'Savings',
    VAR3: accountNumber,
  });
}

export function sendAccountClosed(
  mobile: string, memberName: string, accountNumber: string,
): void {
  void sendFlow(env.MSG91_FLOW_ACCOUNT_CLOSED ?? '', mobile, {
    VAR1: memberName,
    VAR2: accountNumber,
  });
}

export function sendTransactionAuthorized(
  mobile: string, memberName: string, accountNumber: string,
  txnNumber: string, amountPaise: number,
): void {
  void sendFlow(env.MSG91_FLOW_TXN_AUTHORIZED ?? '', mobile, {
    VAR1: memberName,
    VAR2: txnNumber,
    VAR3: formatRupees(amountPaise),
    VAR4: accountNumber,
  });
}
