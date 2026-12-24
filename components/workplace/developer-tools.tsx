"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  choices,
  orders,
  owners,
  qualifies,
  repairs,
  safeguards,
  shippingLabel,
  type Repair,
} from "@/lib/simulation/developer";
import type { Payload } from "@/lib/simulation/engine";

import { SelectField } from "./fields";

export function DeveloperTool({
  tool,
  repair,
  disabled,
  onSubmit,
}: {
  tool: string;
  repair: Repair;
  disabled: boolean;
  onSubmit: (payload: Payload) => void;
}) {
  const [proposal, setProposal] = useState<Repair>("inclusive");
  const [messageRule, setMessageRule] = useState("rule");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    onSubmit(
      Object.fromEntries(
        [...values].map(([name, value]) => [name, String(value)]),
      ),
    );
  }
  return (
    <form onSubmit={submit}>
      <fieldset disabled={disabled} className="grid min-w-0 gap-5">
        <legend className="sr-only">Submit work</legend>
        {tool === "codeReview" && (
          <>
            <pre className="rounded-xl bg-emerald-950 p-4 text-xs leading-relaxed break-words whitespace-pre-wrap text-white sm:p-5 sm:text-sm">
              <code>{`function qualifies(subtotalCents) {\n  return subtotalCents > 5000;\n}`}</code>
            </pre>
            <SelectField
              label="Line to flag"
              name="line"
              options={{
                parameter: "Function parameter",
                comparison: "Eligibility comparison",
              }}
            />
            <label className="grid gap-1.5 text-sm font-medium">
              Proposed repair
              <NativeSelect
                name="repair"
                value={proposal}
                onChange={(event) => setProposal(event.target.value as Repair)}
              >
                {Object.entries(repairs).map(([value, title]) => (
                  <NativeSelectOption key={value} value={value}>
                    {title}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <table className="w-full text-left text-sm [&_td]:px-1.5 [&_th]:px-1.5 sm:[&_td]:px-3 sm:[&_th]:px-3">
              <caption className="mb-2 text-left font-semibold">
                Eligibility preview
              </caption>
              <thead className="bg-stone-100 [&_th]:py-3">
                <tr>
                  <th scope="col">Subtotal</th>
                  <th scope="col">Original</th>
                  <th scope="col">Proposed</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((cents) => (
                  <tr key={cents} className="border-t border-stone-200">
                    <th scope="row" className="py-3 font-normal">
                      {cents}¢
                    </th>
                    <td>{shippingLabel(qualifies("strictGreater", cents))}</td>
                    <td>{shippingLabel(qualifies(proposal, cents))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {tool === "checkoutMessage" && (
          <>
            <label className="grid gap-1.5 text-sm font-medium">
              Show the free-shipping message
              <NativeSelect
                name="message"
                value={messageRule}
                onChange={(event) => setMessageRule(event.target.value)}
              >
                <NativeSelectOption value="rule">
                  When the shipping rule returns eligible
                </NativeSelectOption>
                <NativeSelectOption value="always">
                  For every order
                </NativeSelectOption>
              </NativeSelect>
            </label>
            <div className="grid gap-3">
              {orders.map((cents) => (
                <div key={cents}>
                  <p className="mb-1 text-sm text-stone-600">
                    {cents}¢ preview:{" "}
                    {messageRule === "always" || qualifies(repair, cents)
                      ? "Free-shipping message visible"
                      : "No message"}
                  </p>
                  <SelectField
                    label={`Expected shipping for ${cents} cents`}
                    name={`case${cents}`}
                    options={{ skip: "Skip case", free: "Free", paid: "Paid" }}
                    initial="skip"
                  />
                </div>
              ))}
            </div>
          </>
        )}
        {tool === "releaseDecision" && (
          <>
            <p className="text-sm text-stone-700">
              Limiting rollout gets the fix to first-party checkout today.
              Holding the release keeps the escalation open while the partner
              contract is checked.
            </p>
            <SelectField
              label="Release scope"
              name="choice"
              options={choices}
            />
            <SelectField
              label="Safeguard"
              name="safeguard"
              options={safeguards}
            />
            <SelectField
              label="Follow-up owner"
              name="owner"
              options={owners}
            />
          </>
        )}
        <Button className="justify-self-start" type="submit">
          {tool === "releaseDecision"
            ? "Submit release decision"
            : "Submit work"}
        </Button>
      </fieldset>
    </form>
  );
}
