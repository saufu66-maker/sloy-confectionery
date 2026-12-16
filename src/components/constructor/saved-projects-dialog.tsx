"use client";

import { useState } from "react";
import { Bookmark, FolderOpen, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/field";
import { calculatePrice, formatPrice, pluralTiers } from "@/lib/pricing";
import { formatDateTime } from "@/lib/utils";
import { normalizeConfig, useConstructorStore } from "@/store/constructor-store";
import { useOrdersStore } from "@/store/orders-store";

export function SavedProjectsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const saved = useConstructorStore((state) => state.saved);
  const saveProject = useConstructorStore((state) => state.saveProject);
  const applyConfig = useConstructorStore((state) => state.applyConfig);
  const deleteProject = useConstructorStore((state) => state.deleteProject);
  const overrides = useOrdersStore((state) => state.overrides);
  const ordersHydrated = useOrdersStore((state) => state.hydrated);
  const [name, setName] = useState("");

  const handleOpenChange = (next: boolean) => {
    if (!next) setName("");
    onOpenChange(next);
  };

  const handleSave = () => {
    const project = saveProject(name);
    setName("");
    toast.success("Проект сохранён", {
      description: `«${project.name}» останется в этом браузере — можно вернуться и продолжить.`,
    });
  };

  const handleLoad = (projectId: string) => {
    const project = saved.find((item) => item.id === projectId);
    if (!project) return;
    const effectiveOverrides = ordersHydrated ? overrides : {};
    applyConfig(normalizeConfig(project.config, effectiveOverrides));
    toast.success(`Проект «${project.name}» загружен в конструктор`);
    onOpenChange(false);
  };

  const handleDelete = (projectId: string) => {
    const project = saved.find((item) => item.id === projectId);
    deleteProject(projectId);
    if (project) toast(`Проект «${project.name}» удалён`);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        title="Сохранённые проекты"
        description="Проекты тортов, сохранённые в этом браузере"
        className="max-w-xl"
      >
        <h2 className="pr-10 font-display text-[28px] leading-none text-cocoa">
          Сохранённые проекты
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-cocoa-soft">
          Проекты хранятся в этом браузере. Сохраните текущий состав, чтобы вернуться к нему позже или сравнить варианты.
        </p>

        <div className="mt-6 rounded-[22px] border border-cocoa/12 bg-paper/80 p-4">
          <Label htmlFor="project-name">Название проекта</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={48}
              placeholder="Например: Мамин юбилей"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleSave();
                }
              }}
            />
            <Button onClick={handleSave} className="shrink-0 sm:h-12">
              <Save className="size-4" />
              Сохранить
            </Button>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-cocoa-mute">
              В архиве · {saved.length}
            </h3>
          </div>

          {saved.length === 0 ? (
            <div className="mt-3 flex flex-col items-center rounded-[22px] border border-dashed border-cocoa/20 bg-cream/60 px-6 py-8 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-sand text-cocoa-soft">
                <Bookmark className="size-5" />
              </span>
              <p className="mt-3 font-display text-[19px] text-cocoa">Пока пусто</p>
              <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-cocoa-soft">
                Соберите торт и нажмите «Сохранить» — проект появится здесь.
              </p>
            </div>
          ) : (
            <ul className="mt-3 max-h-[38vh] space-y-2.5 overflow-y-auto pr-1">
              {saved.map((project) => {
                const effectiveOverrides = ordersHydrated ? overrides : {};
                const normalized = normalizeConfig(project.config, effectiveOverrides);
                const price = calculatePrice(normalized, effectiveOverrides).subtotal;
                return (
                  <li
                    key={project.id}
                    className="flex flex-col gap-3 rounded-[20px] border border-cocoa/10 bg-paper/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-cocoa">{project.name}</p>
                      <p className="mt-1 text-[12px] text-cocoa-mute">
                        {project.config.tiers} {pluralTiers(project.config.tiers)} · {formatPrice(price)} ·{" "}
                        {formatDateTime(project.savedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleLoad(project.id)}>
                        <FolderOpen className="size-3.5" />
                        Загрузить
                      </Button>
                      <button
                        type="button"
                        onClick={() => handleDelete(project.id)}
                        aria-label={`Удалить проект «${project.name}»`}
                        title="Удалить проект"
                        className="grid size-9 place-items-center rounded-full text-cocoa-mute transition-colors hover:bg-[#f5e1e1] hover:text-[#9b2d35]"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
