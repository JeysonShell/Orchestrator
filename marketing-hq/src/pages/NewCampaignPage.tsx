import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Lightbulb, Loader2, Sparkles } from "lucide-react";
import { CampaignFlowNav } from "@/components/CampaignFlowNav";
import { FormField, inputClassName } from "@/components/FormField";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import { createRun } from "@/lib/api";
import { campaignExamples } from "@/lib/campaign-examples";
import type { CampaignFormInput } from "@/lib/types";
import {
  hasFormErrors,
  validateCampaignForm,
  type CampaignFormErrors,
} from "@/lib/validate-campaign-form";
import { cn } from "@/lib/utils";

const emptyForm: CampaignFormInput = {
  event_name: "",
  event_description: "",
  niche: "",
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
        description="Опишите мероприятие — оркестратор распределит задачу между AI-агентами."
      />

      <CampaignFlowNav activeStep="campaign" />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Данные мероприятия</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <FormField
                id="event_name"
                label="Название мероприятия"
                error={errors.event_name}
              >
                <input
                  id="event_name"
                  name="event_name"
                  type="text"
                  value={values.event_name}
                  onChange={(e) => updateField("event_name", e.target.value)}
                  placeholder="Например: Фестиваль уличной еды"
                  className={inputClassName(Boolean(errors.event_name))}
                  aria-invalid={Boolean(errors.event_name)}
                  autoComplete="off"
                />
              </FormField>

              <FormField
                id="event_description"
                label="Описание мероприятия"
                error={errors.event_description}
                hint="Минимум 20 символов: аудитория, формат, цели продвижения"
              >
                <textarea
                  id="event_description"
                  name="event_description"
                  value={values.event_description}
                  onChange={(e) =>
                    updateField("event_description", e.target.value)
                  }
                  rows={5}
                  placeholder="Для кого мероприятие, что важно подчеркнуть…"
                  className={cn(
                    inputClassName(Boolean(errors.event_description)),
                    "resize-y",
                  )}
                  aria-invalid={Boolean(errors.event_description)}
                />
              </FormField>

              <FormField
                id="niche"
                label="Ниша / категория"
                error={errors.niche}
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

              {submitError ? (
                <p className="rounded-lg border border-error/20 bg-error/5 px-3 py-2 text-sm text-error">
                  {submitError}
                </p>
              ) : null}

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
                    Обычно выполнение занимает 5–15 минут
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
                Нажмите, чтобы подставить данные в форму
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
