import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Lightbulb, Link2, Loader2, Sparkles } from "lucide-react";
import { AgentSelector } from "@/components/AgentSelector";
import { CampaignFlowNav } from "@/components/CampaignFlowNav";
import { FormField, inputClassName } from "@/components/FormField";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import { createRun } from "@/lib/api";
import { ALL_AGENT_IDS } from "@/lib/agent-options";
import { campaignExamples } from "@/lib/campaign-examples";
import type { ApiAgentStep } from "@/lib/api-types";
import type { CampaignFormInput } from "@/lib/types";
import {
  hasFormErrors,
  validateCampaignForm,
  type CampaignFormErrors,
} from "@/lib/validate-campaign-form";
import { cn } from "@/lib/utils";

const emptyForm: CampaignFormInput = {
  project_url: "",
  niche: "",
  notes: "",
  selected_agents: [...ALL_AGENT_IDS],
};

export function NewCampaignPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<CampaignFormInput>(emptyForm);
  const [errors, setErrors] = useState<CampaignFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: createRun,
    onSuccess: ({ runId }) => {
      navigate(`/runs/${runId}`);
    },
    onError: (error) => {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : "Не удалось запустить кампанию. Попробуйте снова.",
      );
    },
  });

  const setSelectedAgents = (agents: ApiAgentStep[]) => {
    setSubmitError(null);
    setValues((prev) => ({ ...prev, selected_agents: agents }));
    if (errors.selected_agents) {
      setErrors((prev) => ({ ...prev, selected_agents: undefined }));
    }
  };

  const updateField = (field: keyof CampaignFormInput, value: string) => {
    setSubmitError(null);
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (errors[field]) {
        const fieldErrors = validateCampaignForm(next);
        setErrors((prevErrors) => ({
          ...prevErrors,
          [field]: fieldErrors[field],
        }));
      }
      return next;
    });
  };

  const applyExample = (example: CampaignFormInput) => {
    setValues(example);
    setErrors({});
    setSubmitError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCampaignForm(values);
    setErrors(validationErrors);
    if (hasFormErrors(validationErrors)) return;
    mutation.mutate(values);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        title="Новая кампания"
        description="Вставьте ссылку на проект — AI-команда изучит страницу и подготовит материалы."
      />

      <CampaignFlowNav activeStep="campaign" />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Ссылка на проект</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <FormField
                id="project_url"
                label="Ссылка на сайт или страницу"
                error={errors.project_url}
                hint="Публичная страница мероприятия, лендинг или карточка на афише"
              >
                <div className="relative">
                  <Link2
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                    aria-hidden
                  />
                  <input
                    id="project_url"
                    name="project_url"
                    type="url"
                    inputMode="url"
                    value={values.project_url}
                    onChange={(e) =>
                      updateField("project_url", e.target.value)
                    }
                    placeholder="https://example.com/event"
                    className={cn(
                      inputClassName(Boolean(errors.project_url)),
                      "pl-10",
                    )}
                    aria-invalid={Boolean(errors.project_url)}
                    autoComplete="url"
                  />
                </div>
              </FormField>

              <FormField
                id="niche"
                label="Ниша / категория"
                error={errors.niche}
                hint="Помогает SEO и продажам точнее подобрать площадки"
              >
                <input
                  id="niche"
                  name="niche"
                  type="text"
                  value={values.niche}
                  onChange={(e) => updateField("niche", e.target.value)}
                  placeholder="Например: Музыкальные фестивали"
                  className={inputClassName(Boolean(errors.niche))}
                  aria-invalid={Boolean(errors.niche)}
                  autoComplete="off"
                />
              </FormField>

              <FormField
                id="notes"
                label="Дополнительные указания"
                error={errors.notes}
                hint="Необязательно: акценты, ЦА, ограничения"
              >
                <textarea
                  id="notes"
                  name="notes"
                  value={values.notes ?? ""}
                  onChange={(e) => updateField("notes", e.target.value)}
                  rows={3}
                  placeholder="Например: упор на Telegram, дедлайн через 2 недели…"
                  className={cn(
                    inputClassName(Boolean(errors.notes)),
                    "resize-y",
                  )}
                  aria-invalid={Boolean(errors.notes)}
                />
              </FormField>

              <AgentSelector
                value={values.selected_agents}
                onChange={setSelectedAgents}
                error={errors.selected_agents}
                disabled={mutation.isPending}
              />

              {submitError ? (
                <p className="rounded-lg border border-error/20 bg-error/5 px-3 py-2 text-sm text-error">
                  {submitError}
                </p>
              ) : null}

              <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-text-secondary">
                Сначала оркестратор загрузит и разберёт страницу по ссылке, затем
                агенты SEO, дизайн, SMM и продажи начнут работу с готовым брифом.
              </div>

              <div className="border-t border-border pt-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={mutation.isPending}
                    className="w-full sm:w-auto"
                  >
                    {mutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Запустить AI-команду
                  </Button>
                  <p className="text-sm text-text-secondary">
                    Анализ страницы + работа агентов: 5–15 минут
                  </p>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        <aside className="space-y-4">
          <Card className="border-border bg-surface-alt/50 shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <Lightbulb className="h-4 w-4 text-primary" aria-hidden />
                Примеры
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              <p className="text-xs text-text-secondary">
                Нажмите, чтобы подставить ссылку и нишу
              </p>
              <ul className="space-y-2">
                {campaignExamples.map((example) => (
                  <li key={example.label}>
                    <button
                      type="button"
                      onClick={() => applyExample(example.values)}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-left text-sm text-text-primary transition-colors hover:border-primary/40 hover:bg-primary/5"
                    >
                      {example.label}
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}