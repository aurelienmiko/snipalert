"use client";

import { GuideHelpLink } from "@/components/guides/guide-help-link";

import {
    OwnProxyUsageSummary,
    type OwnProxyUsage,
} from "@/components/monitors/own-proxy-usage";

import { createMonitor, testDiscordWebhook } from "@/actions/monitor";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SavedDiscordWebhookSelect } from "@/components/monitors/saved-discord-webhook-select";
import { Label } from "@/components/ui/label";
import { CategoryPicker } from "@/components/monitors/category-picker";
import { BrandPicker } from "@/components/monitors/brand-picker";
import { SizePicker } from "@/components/monitors/size-picker";
import { RegionPicker } from "@/components/monitors/region-picker";
import { CountryFilterPicker } from "@/components/monitors/country-filter-picker";
import { ColorPicker } from "@/components/monitors/color-picker";
import { StatusPicker } from "@/components/monitors/status-picker";
import { PlatformPicker } from "@/components/monitors/platform-picker";
import { AntiKeywordInput } from "@/components/monitors/anti-keyword-input";
import { SellerQualityFilter } from "@/components/monitors/seller-quality-filter";
import { DealAlertField } from "@/components/monitors/deal-alert-field";
import {
    ActiveFilterField,
    formatFilterCount,
    formatPriceFilterSummary,
} from "@/components/monitors/active-filter-field";
import { MonitorPresetPicker } from "@/components/monitors/preset-picker";
import {
    FormSection,
    RegionPoolStatus,
    getFreeProxyRegionHealth,
    type FreeProxyOption,
} from "@/components/monitors/monitor-form-sections";
import { QuietHoursSection } from "@/components/monitors/quiet-hours-section";
import { VintedUrlImporter } from "@/components/monitors/vinted-url-importer";
import { Switch } from "@/components/ui/switch";
import {
    getRegionCurrencyCode,
    getStatusLocaleForRegionCodes,
} from "@/lib/regions";
import {
    DEFAULT_QUERY_DELAY_MS,
    MAX_QUERY_DELAY_MS,
    MIN_QUERY_DELAY_MS,
} from "@/lib/monitor-delay";
import {
    buildVintedMonitorUrl,
    parseVintedSearchUrl,
    type VintedSearchImport,
} from "@/lib/vinted-url";
import {
    MAX_MONITOR_QUERY_LENGTH,
    parseMonitorQueries,
} from "@/lib/monitor-query";
import { hasVideoGamePlatformCatalog } from "@/lib/video-game-platforms";
import {
    getMonitorPreset,
    type MonitorPreset,
    type MonitorPresetKey,
} from "@/lib/monitor-presets";
import {
    ArrowLeft,
    Bell,
    ChevronDown,
    Copy,
    Eye,
    ExternalLink,
    Network,
    Plus,
    LoaderCircle,
    Send,
    Settings2,
    Sparkles,
    SlidersHorizontal,
    Wrench,
    X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    useState,
    useEffect,
    useCallback,
    useRef,
    type FocusEvent,
    type FormEvent,
} from "react";
import { toast } from "sonner";
import { useMonitorMaintenance } from "@/components/maintenance/monitor-maintenance-context";

type ProxyGroupOption = {
    id: number;
    name: string;
    proxyCount: number;
};

export default function NewMonitorPage() {
    const router = useRouter();
    const { maintenance } = useMonitorMaintenance();
    const [name, setName] = useState("");
    const [selectedPreset, setSelectedPreset] =
        useState<MonitorPresetKey | null>(null);
    const [presetsOpen, setPresetsOpen] = useState(true);
    const [antiKeywordResetKey, setAntiKeywordResetKey] = useState(0);
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedCategoryLabels, setSelectedCategoryLabels] = useState<
        string[]
    >([]);
    const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
    const [vintedExtraParams, setVintedExtraParams] = useState("");
    const [selectedRegion, setSelectedRegion] = useState<string>("fr");
    const [selectedAllowedCountries, setSelectedAllowedCountries] = useState<
        string[]
    >([]);
    const [query, setQuery] = useState("");
    const [titleOnly, setTitleOnly] = useState(false);
    const [antiKeywordCount, setAntiKeywordCount] = useState(0);
    const [priceMin, setPriceMin] = useState("");
    const [priceMax, setPriceMax] = useState("");
    const [sellerQualityEnabled, setSellerQualityEnabled] = useState(false);
    const [minSellerRating, setMinSellerRating] = useState(4.5);
    const [minSellerRatingCount, setMinSellerRatingCount] = useState(5);
    const [proxyGroups, setProxyGroups] = useState<ProxyGroupOption[]>([]);
    const [ownProxyUsage, setOwnProxyUsage] = useState<OwnProxyUsage | null>(
        null,
    );
    const [freeProxy, setFreeProxy] = useState<FreeProxyOption>({
        enabled: false,
        activeCount: 0,
        minActivePerRegion: 25,
        regions: {},
    });
    const [userRole, setUserRole] = useState<string>("free");
    const [selectedProxyGroup, setSelectedProxyGroup] = useState<string>("");
    const [webhookUrl, setWebhookUrl] = useState<string>("");
    const [hasTelegramConnection, setHasTelegramConnection] = useState(false);
    const [telegramEnabled, setTelegramEnabled] = useState(false);
    const [isTestingWebhook, setIsTestingWebhook] = useState(false);
    const [loading, setLoading] = useState(true);
    const [settingsLoadFailed, setSettingsLoadFailed] = useState(false);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [isCreating, setIsCreating] = useState(false);
    const [createError, setCreateError] = useState("");
    const creatingRef = useRef(false);

    const handlePresetSelect = (preset: MonitorPreset) => {
        setSelectedPreset(preset.key);
        setName(preset.name);
        setQuery(preset.query);
        setTitleOnly(false);
        setAntiKeywordCount(preset.antiKeywords.length);
        setAntiKeywordResetKey((current) => current + 1);
        setSelectedBrands([...preset.brandIds]);
        setSelectedCategories([...preset.catalogIds]);
        setSelectedCategoryLabels([]);
        setSelectedSizes([...preset.sizeIds]);
        setSelectedColors([...preset.colorIds]);
        setSelectedStatuses([...preset.statusIds]);
        setSelectedPlatforms([]);
        // The selected Vinted region already chooses the marketplace. Enabling
        // the strict seller-location gate here silently drops cross-border
        // catalogue matches (and makes presets appear broken, especially in
        // UK). Users can still opt into that stricter filter below.
        setSelectedAllowedCountries([]);
        setPriceMin(String(preset.priceMin));
        setPriceMax(String(preset.priceMax));
        setSellerQualityEnabled(false);
        setMinSellerRating(4.5);
        setMinSellerRatingCount(5);
    };

    const handleClearPreset = () => {
        setSelectedPreset(null);
        setName("");
        setQuery("");
        setTitleOnly(false);
        setAntiKeywordCount(0);
        setSelectedBrands([]);
        setSelectedCategories([]);
        setSelectedCategoryLabels([]);
        setSelectedSizes([]);
        setSelectedColors([]);
        setSelectedStatuses([]);
        setSelectedPlatforms([]);
        setSelectedAllowedCountries([]);
        setPriceMin("");
        setPriceMax("");
        setSellerQualityEnabled(false);
        setMinSellerRating(4.5);
        setMinSellerRatingCount(5);
        setAntiKeywordResetKey((current) => current + 1);
    };

    const handleVintedUrlImport = useCallback(
        (imported: VintedSearchImport) => {
            setSelectedPreset(null);
            setQuery(imported.query);
            setPriceMin(imported.priceMin);
            setPriceMax(imported.priceMax);
            setSelectedRegion(imported.region);
            setSelectedSizes(imported.sizeIds);
            setSelectedCategories(imported.catalogIds);
            setSelectedCategoryLabels([]);
            setSelectedBrands(imported.brandIds);
            setSelectedColors(imported.colorIds);
            setSelectedStatuses(imported.statusIds);
            setSelectedPlatforms(imported.videoGamePlatformIds);
            setVintedExtraParams(imported.extraParams);
        },
        [],
    );

    useEffect(() => {
        const fragment = new URLSearchParams(window.location.hash.slice(1));
        const handoffUrl = fragment.get("vintrack-vinted-search");
        if (!handoffUrl) return;

        const parsed = parseVintedSearchUrl(handoffUrl);
        const cleanUrl = `${window.location.pathname}${window.location.search}`;
        if (!parsed.ok) {
            window.history.replaceState(window.history.state, "", cleanUrl);
            toast.error(parsed.error);
            return;
        }

        const timer = window.setTimeout(() => {
            window.history.replaceState(window.history.state, "", cleanUrl);
            handleVintedUrlImport(parsed.value);
            setName(
                (current) =>
                    current ||
                    `${parsed.value.query || "Recherche Vinted"} ${parsed.value.region.toUpperCase()}`,
            );
            setPresetsOpen(false);
            toast.success(
                "Recherche Vinted importée. Vérifie les réglages avant de créer l'alerte.",
            );
        }, 0);
        return () => window.clearTimeout(timer);
    }, [handleVintedUrlImport]);

    const handleRegionChange = (nextRegion: string) => {
        setSelectedAllowedCountries((current) =>
            selectedPreset &&
            current.length === 1 &&
            current[0] === selectedRegion
                ? [nextRegion]
                : current,
        );
        setSelectedRegion(nextRegion);
    };

    const handleTestWebhook = async () => {
        if (!webhookUrl) {
            toast.error("Colle d'abord l'adresse du webhook");
            return;
        }
        setIsTestingWebhook(true);
        const result = await testDiscordWebhook(webhookUrl);
        setIsTestingWebhook(false);

        if (result.error) {
            toast.error(result.error);
        } else {
            toast.success("Message de test envoyé !");
        }
    };

    const handleQueryDelayInput = (event: FormEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        if (
            Number.isFinite(input.valueAsNumber) &&
            input.valueAsNumber > MAX_QUERY_DELAY_MS
        ) {
            input.value = String(MAX_QUERY_DELAY_MS);
        }
    };

    const handleQueryDelayBlur = (event: FocusEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        if (!input.value || !Number.isFinite(input.valueAsNumber)) {
            input.value = String(DEFAULT_QUERY_DELAY_MS);
            return;
        }
        if (input.valueAsNumber < MIN_QUERY_DELAY_MS) {
            input.value = String(MIN_QUERY_DELAY_MS);
        }
    };

    const handleCopyPreviewUrl = async () => {
        try {
            await navigator.clipboard.writeText(previewUrl);
            toast.success("Lien copié");
        } catch {
            toast.error("Le lien n'a pas pu être copié");
        }
    };

    const handleCreate = async (formData: FormData) => {
        if (creatingRef.current) return;
        creatingRef.current = true;
        setIsCreating(true);
        setCreateError("");
        const createPromise = createMonitor(formData).then((result) => {
            if (!result.ok) throw new Error(result.message);
            return result;
        });

        try {
            await toast.promise(createPromise, {
                loading: "Création de l'alerte…",
                success: (result) =>
                    result.rewardNotice
                        ? `${result.rewardNotice.title}: ${result.rewardNotice.message}`
                        : result.started
                          ? "Alerte créée"
                          : result.pauseReason === "own-proxy-limit"
                            ? "Alerte enregistrée en pause : tu as atteint ta limite avec tes propres proxies."
                            : result.pauseReason === "free-proxy-limit"
                              ? "Alerte enregistrée en pause : tu as atteint ta limite avec les proxies gratuits"
                              : "Alerte enregistrée en pause : tu as atteint le nombre d'alertes actives de ton abonnement",
                error: (error) =>
                    error instanceof Error
                        ? error.message
                        : "L'alerte n'a pas pu être créée",
            });

            const result = await createPromise;
            router.push(result.redirectTo);
            router.refresh();
        } catch (error) {
            creatingRef.current = false;
            setIsCreating(false);
            setCreateError(
                error instanceof Error
                    ? error.message
                    : "L'alerte n'a pas pu être créée. Vérifie tes réglages et réessaie.",
            );
        }
    };

    const handleCategoryChange = useCallback((ids: string[]) => {
        setSelectedCategories(ids);
        if (!hasVideoGamePlatformCatalog(ids)) {
            setSelectedPlatforms([]);
        }
    }, []);

    const handleCategorySelectionMetaChange = useCallback(
        ({ selectedLabels }: { selectedLabels: string[] }) => {
            setSelectedCategoryLabels((current) => {
                if (
                    current.length === selectedLabels.length &&
                    current.every(
                        (value, index) => value === selectedLabels[index],
                    )
                ) {
                    return current;
                }

                return selectedLabels;
            });
        },
        [],
    );

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            fetch("/api/proxy-groups").then((res) => {
                if (!res.ok) throw new Error("Réglages de proxy indisponibles");
                return res.json();
            }),
            fetch("/api/telegram/connection")
                .then((res) => res.json())
                .catch(() => ({ connected: false })),
        ])
            .then(([proxyData, telegramData]) => {
                if (cancelled) return;
                const groups = proxyData.groups || [];
                const role = proxyData.role || "free";
                const freeProxyOption = proxyData.freeProxy || {
                    enabled: false,
                    activeCount: 0,
                    minActivePerRegion: 25,
                    regions: {},
                };

                setOwnProxyUsage(proxyData.ownProxyUsage ?? null);
                setProxyGroups(groups);
                setUserRole(role);
                setFreeProxy(freeProxyOption);
                setSelectedProxyGroup((current) => {
                    if (role !== "admin") return "server";
                    if (current) return current;
                    if (freeProxyOption.enabled) {
                        return "free";
                    }
                    return "server";
                });
                setHasTelegramConnection(Boolean(telegramData.connected));
                setTelegramEnabled(Boolean(telegramData.connected));
                setLoading(false);
                setSettingsLoadFailed(false);
            })
            .catch(() => {
                if (!cancelled) {
                    setLoading(false);
                    setSettingsLoadFailed(true);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [loadAttempt]);

    const hasVideoGamePlatformContext =
        hasVideoGamePlatformCatalog(selectedCategories);
    const activeVideoGamePlatformIds = hasVideoGamePlatformContext
        ? selectedPlatforms
        : [];
    const previewUrl = buildVintedMonitorUrl({
        region: selectedRegion,
        query,
        priceMin,
        priceMax,
        sizeIds: selectedSizes,
        catalogIds: selectedCategories,
        brandIds: selectedBrands,
        colorIds: selectedColors,
        statusIds: selectedStatuses,
        videoGamePlatformIds: activeVideoGamePlatformIds,
        extraParams: vintedExtraParams,
    });
    const queryAlternativeCount = parseMonitorQueries(query).length;
    const selectedRegionFreeProxyHealth = getFreeProxyRegionHealth(
        freeProxy,
        selectedRegion,
    );
    const selectedRegionFreeProxyCount =
        selectedRegionFreeProxyHealth?.mature ?? 0;
    const isFreeProxyAvailableForRegion = Boolean(
        freeProxy.enabled &&
        (selectedRegion !== "uk" || selectedRegionFreeProxyHealth?.healthy),
    );
    const isFreeProxyReadyForRegion = Boolean(
        freeProxy.enabled && selectedRegionFreeProxyHealth?.healthy,
    );
    const advancedCount = [
        titleOnly,
        selectedAllowedCountries.length > 0,
        sellerQualityEnabled,
    ].filter(Boolean).length;
    const activeFilterCount = [
        selectedCategories.length > 0,
        selectedBrands.length > 0,
        selectedColors.length > 0,
        selectedStatuses.length > 0,
        activeVideoGamePlatformIds.length > 0,
        selectedSizes.length > 0,
    ].filter(Boolean).length;
    const selectedCurrencyCode = getRegionCurrencyCode(selectedRegion);
    const priceFilterSummary = formatPriceFilterSummary(
        priceMin,
        priceMax,
        selectedCurrencyCode,
    );
    const notificationChannelCount =
        Number(Boolean(webhookUrl)) + Number(telegramEnabled);
    const selectedProxySummary = loading
        ? "Chargement"
        : selectedProxyGroup === "free"
          ? "Proxies gratuits"
          : selectedProxyGroup === "server"
            ? "Serveur"
            : (proxyGroups.find(
                  (group) => String(group.id) === selectedProxyGroup,
              )?.name ?? "Choisir");

    if (maintenance.enabled) {
        return (
            <div className="mx-auto max-w-4xl space-y-4">
                <div className="flex items-center gap-3">
                    <Button asChild variant="outline" size="icon-sm">
                        <Link href="/dashboard" aria-label="Retour aux alertes">
                            <ArrowLeft aria-hidden="true" className="size-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Créer une alerte
                        </h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">
                            Choisis ta recherche, tes filtres et tes
                            notifications.
                        </p>
                    </div>
                </div>

                <Card
                    className="border-red-500/25 bg-red-500/5 py-0"
                    data-testid="monitor-creation-maintenance"
                >
                    <CardContent className="flex flex-col items-start gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-red-500 text-white">
                                <Wrench className="size-5" />
                            </span>
                            <div>
                                <h2 className="text-base font-semibold">
                                    La création d&apos;alertes est momentanément
                                    indisponible
                                </h2>
                                <p className="text-muted-foreground mt-1 max-w-2xl text-sm leading-6">
                                    SnipAlert est en maintenance. Tu pourras
                                    créer une alerte dès qu&apos;elle sera
                                    terminée.
                                </p>
                            </div>
                        </div>
                        <Button asChild variant="outline" className="shrink-0">
                            <Link href="/dashboard">Retour aux alertes</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl space-y-4">
            <div className="flex items-center gap-3">
                <Button asChild variant="outline" size="icon-sm">
                    <Link href="/dashboard" aria-label="Retour aux alertes">
                        <ArrowLeft aria-hidden="true" className="size-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Créer une alerte
                    </h1>
                    <p className="text-muted-foreground mt-0.5 text-sm">
                        Choisis ta recherche, tes filtres et tes notifications.
                    </p>
                </div>
            </div>

            {settingsLoadFailed && (
                <div
                    role="alert"
                    className="border-destructive/25 bg-destructive/5 flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2 text-sm"
                >
                    <p className="min-w-0 flex-1">
                        Les réglages n&apos;ont pas pu être chargés. Réessaie
                        avant de créer une alerte.
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={loading}
                        onClick={() => {
                            setLoading(true);
                            setLoadAttempt((attempt) => attempt + 1);
                        }}
                    >
                        {loading ? "Nouvel essai…" : "Réessayer"}
                    </Button>
                </div>
            )}

            <Card className="border-0 bg-transparent py-0 shadow-none">
                <CardContent className="p-0">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            void handleCreate(
                                new FormData(event.currentTarget),
                            );
                        }}
                        className="space-y-4"
                        aria-busy={isCreating}
                        onInvalidCapture={(event) => {
                            const field = event.target as HTMLInputElement;
                            for (
                                let section = field.closest("details");
                                section;
                                section =
                                    section.parentElement?.closest("details") ??
                                    null
                            )
                                section.open = true;
                        }}
                    >
                        <input
                            type="hidden"
                            name="preset_key"
                            value={selectedPreset ?? ""}
                        />
                        <details
                            className="group border-border/60 bg-muted/20 rounded-lg border"
                            open={presetsOpen}
                            onToggle={(event) =>
                                setPresetsOpen(event.currentTarget.open)
                            }
                        >
                            <summary className="hover:bg-muted/40 flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3 py-3 transition-colors sm:px-4 [&::-webkit-details-marker]:hidden">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span className="bg-background border-border/70 flex size-7 shrink-0 items-center justify-center rounded-md border">
                                        <Sparkles className="size-3.5 text-amber-600 dark:text-amber-400" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold">
                                            Modèles prêts à l&apos;emploi
                                        </p>
                                        <p className="text-muted-foreground truncate text-[11px]">
                                            Remplis les filtres en un clic, puis
                                            ajuste ce que tu veux.
                                        </p>
                                    </div>
                                </div>
                                <span className="flex shrink-0 items-center gap-2">
                                    {selectedPreset && (
                                        <span className="border-border/70 bg-background text-muted-foreground hidden rounded-md border px-2 py-1 text-[11px] font-medium sm:inline-flex">
                                            {
                                                getMonitorPreset(selectedPreset)
                                                    ?.name
                                            }
                                        </span>
                                    )}
                                    <ChevronDown className="text-muted-foreground size-4 transition-transform group-open:rotate-180" />
                                </span>
                            </summary>
                            <div className="border-border/60 border-t p-3 sm:p-4">
                                {selectedPreset && (
                                    <div className="mb-2 flex justify-end">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 gap-1 px-2 text-xs"
                                            onClick={handleClearPreset}
                                        >
                                            <X className="size-3" /> Effacer
                                        </Button>
                                    </div>
                                )}
                                <MonitorPresetPicker
                                    selected={selectedPreset}
                                    onSelect={handlePresetSelect}
                                    compact
                                />
                            </div>
                        </details>
                        <VintedUrlImporter
                            compact
                            idPrefix="new-monitor"
                            extraParams={vintedExtraParams}
                            onImport={handleVintedUrlImport}
                            onClearExtraParams={() => setVintedExtraParams("")}
                        />
                        <input
                            type="hidden"
                            name="vinted_extra_params"
                            value={vintedExtraParams}
                        />
                        <FormSection
                            compact
                            id="monitor-basics"
                            title="L'essentiel"
                            description="Nom, mots-clés et pays Vinted."
                            icon={Settings2}
                            summary={selectedRegion.toUpperCase()}
                        >
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-[13px]">
                                    Nom de l&apos;alerte
                                </Label>
                                <Input
                                    name="name"
                                    id="name"
                                    placeholder="ex. Veste Carhartt L"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    required
                                />
                                <p className="text-muted-foreground text-[12px]">
                                    Il apparaît sur ton tableau de bord et dans
                                    tes notifications.
                                </p>
                            </div>

                            <ActiveFilterField
                                active={queryAlternativeCount > 0}
                                summary={formatFilterCount(
                                    queryAlternativeCount,
                                    "recherche",
                                    "recherches",
                                )}
                                testId="query-filter-field"
                            >
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="query"
                                        className="text-[13px]"
                                    >
                                        Mots-clés{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <Input
                                        name="query"
                                        id="query"
                                        placeholder="ex. veste carhartt, carhartt detroit"
                                        value={query}
                                        maxLength={MAX_MONITOR_QUERY_LENGTH}
                                        onChange={(event) =>
                                            setQuery(event.target.value)
                                        }
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        Sépare plusieurs recherches par des
                                        virgules. SnipAlert les vérifie à tour
                                        de rôle
                                        {queryAlternativeCount > 1
                                            ? ` (${queryAlternativeCount} recherches)`
                                            : ""}
                                        .
                                    </p>
                                </div>
                            </ActiveFilterField>

                            <ActiveFilterField
                                active={Boolean(priceFilterSummary)}
                                summary={priceFilterSummary}
                                testId="price-filter-field"
                            >
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="price_min"
                                            className="text-[13px]"
                                        >
                                            Prix minimum
                                        </Label>
                                        <div className="relative">
                                            <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium">
                                                {selectedCurrencyCode}
                                            </span>
                                            <Input
                                                type="number"
                                                name="price_min"
                                                placeholder="0"
                                                className="pr-14"
                                                value={priceMin}
                                                onChange={(event) =>
                                                    setPriceMin(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="price_max"
                                            className="text-[13px]"
                                        >
                                            Prix maximum
                                        </Label>
                                        <div className="relative">
                                            <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium">
                                                {selectedCurrencyCode}
                                            </span>
                                            <Input
                                                type="number"
                                                name="price_max"
                                                placeholder="Aucun"
                                                className="pr-14"
                                                value={priceMax}
                                                onChange={(event) =>
                                                    setPriceMax(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                                <p className="text-muted-foreground mt-2 text-xs">
                                    Les prix sont dans la monnaie du pays choisi
                                    ({selectedCurrencyCode}).
                                </p>
                            </ActiveFilterField>

                            <ActiveFilterField
                                active={antiKeywordCount > 0}
                                summary={formatFilterCount(
                                    antiKeywordCount,
                                    "mot exclu",
                                    "mots exclus",
                                )}
                                testId="anti-keywords-filter-field"
                            >
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="anti_keywords"
                                        className="text-[13px]"
                                    >
                                        Mots à exclure{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <AntiKeywordInput
                                        key={antiKeywordResetKey}
                                        name="anti_keywords"
                                        defaultValue={
                                            selectedPreset
                                                ? getMonitorPreset(
                                                      selectedPreset,
                                                  )?.antiKeywords.join(",")
                                                : undefined
                                        }
                                        onCountChange={setAntiKeywordCount}
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        Les annonces qui contiennent un de ces
                                        mots dans le titre ou la description
                                        sont ignorées.
                                    </p>
                                </div>
                            </ActiveFilterField>

                            <div className="space-y-2">
                                <Label className="text-[13px]">Pays</Label>
                                <RegionPicker
                                    selected={selectedRegion}
                                    onChange={handleRegionChange}
                                />
                                <input
                                    type="hidden"
                                    name="region"
                                    value={selectedRegion}
                                />
                                <p className="text-muted-foreground text-[12px]">
                                    Le site Vinted à surveiller.
                                </p>
                            </div>
                        </FormSection>

                        <FormSection
                            compact
                            id="monitor-filters"
                            title="Filtres"
                            description="Pour ne recevoir que les annonces qui t'intéressent."
                            defaultOpen={false}
                            icon={SlidersHorizontal}
                            summary={
                                activeFilterCount > 0
                                    ? `${activeFilterCount} ${activeFilterCount === 1 ? "actif" : "actifs"}`
                                    : "Facultatif"
                            }
                        >
                            <ActiveFilterField
                                active={selectedCategories.length > 0}
                                summary={formatFilterCount(
                                    selectedCategories.length,
                                    "catégorie",
                                )}
                                testId="category-filter-field"
                            >
                                <div className="space-y-2">
                                    <Label className="text-[13px]">
                                        Catégorie{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <CategoryPicker
                                        region={selectedRegion}
                                        selected={selectedCategories}
                                        onChange={handleCategoryChange}
                                        onSelectionMetaChange={
                                            handleCategorySelectionMetaChange
                                        }
                                    />
                                    <input
                                        type="hidden"
                                        name="catalog_ids"
                                        value={selectedCategories.join(",")}
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        Limite les résultats à certaines
                                        catégories. Choisis uniquement Jeux
                                        vidéo et consoles pour débloquer le
                                        filtre Plateforme.
                                    </p>
                                </div>
                            </ActiveFilterField>

                            <ActiveFilterField
                                active={selectedBrands.length > 0}
                                summary={formatFilterCount(
                                    selectedBrands.length,
                                    "marque",
                                )}
                                testId="brand-filter-field"
                            >
                                <div className="space-y-2">
                                    <Label className="text-[13px]">
                                        Marque{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <BrandPicker
                                        selected={selectedBrands}
                                        onChange={setSelectedBrands}
                                        region={selectedRegion}
                                        catalogIds={selectedCategories}
                                    />
                                    <input
                                        type="hidden"
                                        name="brand_ids"
                                        value={selectedBrands.join(",")}
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        Tu ne reçois que les annonces de ces
                                        marques. Celles sans marque sont
                                        ignorées.
                                    </p>
                                </div>
                            </ActiveFilterField>

                            <ActiveFilterField
                                active={selectedColors.length > 0}
                                summary={formatFilterCount(
                                    selectedColors.length,
                                    "couleur",
                                )}
                                testId="color-filter-field"
                            >
                                <div className="space-y-2">
                                    <Label className="text-[13px]">
                                        Couleur{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <ColorPicker
                                        selected={selectedColors}
                                        onChange={setSelectedColors}
                                    />
                                    <input
                                        type="hidden"
                                        name="color_ids"
                                        value={selectedColors.join(",")}
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        Limite les résultats à certaines
                                        couleurs.
                                    </p>
                                </div>
                            </ActiveFilterField>

                            {hasVideoGamePlatformContext && (
                                <ActiveFilterField
                                    active={selectedPlatforms.length > 0}
                                    summary={formatFilterCount(
                                        selectedPlatforms.length,
                                        "plateforme",
                                    )}
                                    testId="platform-filter-field"
                                >
                                    <div className="space-y-2">
                                        <Label className="text-[13px]">
                                            Plateforme{" "}
                                            <span className="text-muted-foreground font-normal">
                                                (facultatif)
                                            </span>
                                        </Label>
                                        <PlatformPicker
                                            selected={selectedPlatforms}
                                            onChange={setSelectedPlatforms}
                                            region={selectedRegion}
                                            catalogIds={selectedCategories}
                                        />
                                        <input
                                            type="hidden"
                                            name="video_game_platform_ids"
                                            value={selectedPlatforms.join(",")}
                                        />
                                        <p className="text-muted-foreground text-[12px]">
                                            Pour les jeux vidéo et consoles. Ce
                                            filtre est distinct de la marque.
                                        </p>
                                    </div>
                                </ActiveFilterField>
                            )}

                            <ActiveFilterField
                                active={selectedStatuses.length > 0}
                                summary={formatFilterCount(
                                    selectedStatuses.length,
                                    "état",
                                )}
                                testId="condition-filter-field"
                            >
                                <div className="space-y-2">
                                    <Label className="text-[13px]">
                                        État{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <StatusPicker
                                        selected={selectedStatuses}
                                        onChange={setSelectedStatuses}
                                        locale={getStatusLocaleForRegionCodes(
                                            selectedAllowedCountries.join(","),
                                            selectedRegion,
                                        )}
                                    />
                                    <input
                                        type="hidden"
                                        name="status_ids"
                                        value={selectedStatuses.join(",")}
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        Choisis un ou plusieurs états. Laisse
                                        vide pour tous les accepter.
                                    </p>
                                </div>
                            </ActiveFilterField>

                            <ActiveFilterField
                                active={selectedSizes.length > 0}
                                summary={formatFilterCount(
                                    selectedSizes.length,
                                    "taille",
                                )}
                                testId="size-filter-field"
                            >
                                <div className="space-y-2.5">
                                    <Label className="text-[13px]">
                                        Taille{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <SizePicker
                                        key={`sizes-${selectedPreset ?? "custom"}`}
                                        region={selectedRegion}
                                        selected={selectedSizes}
                                        onChange={setSelectedSizes}
                                        defaultGroup={
                                            getMonitorPreset(selectedPreset)
                                                ?.sizeGroupKey
                                        }
                                    />
                                    <input
                                        type="hidden"
                                        name="size_id"
                                        value={selectedSizes.join(",")}
                                    />
                                </div>
                            </ActiveFilterField>
                        </FormSection>

                        <FormSection
                            compact
                            id="monitor-notifications"
                            title="Notifications"
                            description="Choisis où recevoir les nouvelles annonces."
                            defaultOpen={false}
                            icon={Bell}
                            summary={
                                notificationChannelCount > 0
                                    ? `${notificationChannelCount} active`
                                    : "Non configuré"
                            }
                        >
                            <GuideHelpLink href="/guide/notifications#discord">
                                Guide Discord et Telegram
                            </GuideHelpLink>
                            <div className="space-y-2">
                                <Label
                                    htmlFor="discord_webhook"
                                    className="text-[13px]"
                                >
                                    Webhook Discord{" "}
                                    <span className="text-muted-foreground font-normal">
                                        (facultatif)
                                    </span>
                                </Label>
                                <SavedDiscordWebhookSelect
                                    value={webhookUrl}
                                    onChange={setWebhookUrl}
                                />
                                <div className="flex gap-2">
                                    <Input
                                        name="discord_webhook"
                                        id="discord_webhook"
                                        placeholder="https://discord.com/api/webhooks/"
                                        value={webhookUrl}
                                        onChange={(e) =>
                                            setWebhookUrl(e.target.value)
                                        }
                                        className="flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleTestWebhook}
                                        disabled={
                                            isTestingWebhook || !webhookUrl
                                        }
                                        className="shrink-0 gap-2"
                                    >
                                        <Send className="h-4 w-4" />
                                        {isTestingWebhook
                                            ? "Test en cours…"
                                            : "Tester"}
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <input
                                    type="hidden"
                                    name="telegram_active"
                                    value={telegramEnabled ? "true" : "false"}
                                />
                                <div className="border-border/80 bg-muted/30 flex items-center justify-between rounded-lg border p-3">
                                    <div className="space-y-0.5">
                                        <Label className="text-[13px]">
                                            Notifications Telegram
                                        </Label>
                                        <p className="text-muted-foreground text-[12px]">
                                            {hasTelegramConnection
                                                ? "Envoie les annonces de cette alerte sur ton Telegram."
                                                : "Connecte d'abord Telegram dans les réglages du tableau de bord (icône engrenage)."}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={telegramEnabled}
                                        disabled={!hasTelegramConnection}
                                        onCheckedChange={setTelegramEnabled}
                                    />
                                </div>
                            </div>

                            <DealAlertField />
                        </FormSection>

                        <FormSection
                            compact
                            id="monitor-advanced"
                            title="Options avancées"
                            description="Tu peux créer ton alerte sans y toucher."
                            defaultOpen={false}
                            icon={Settings2}
                            summary={
                                advancedCount > 0
                                    ? `${advancedCount} ${advancedCount === 1 ? "active" : "actives"}`
                                    : "Facultatif"
                            }
                        >
                            <ActiveFilterField
                                active={titleOnly}
                                summary="Titres seulement"
                                testId="title-only-filter-field"
                            >
                                <div className="space-y-2">
                                    <input
                                        type="hidden"
                                        name="title_only"
                                        value={titleOnly ? "true" : "false"}
                                    />
                                    <div className="border-border/80 bg-muted/30 flex items-center justify-between gap-4 rounded-lg border p-3">
                                        <div className="space-y-0.5">
                                            <Label
                                                htmlFor="title-only-switch"
                                                className="text-[13px]"
                                            >
                                                Chercher dans le titre seulement
                                            </Label>
                                            <p className="text-muted-foreground text-[12px]">
                                                Ignore les annonces où tes
                                                mots-clés n&apos;apparaissent
                                                que dans la description.
                                            </p>
                                        </div>
                                        <Switch
                                            id="title-only-switch"
                                            checked={titleOnly}
                                            onCheckedChange={setTitleOnly}
                                        />
                                    </div>
                                </div>
                            </ActiveFilterField>

                            <ActiveFilterField
                                active={selectedAllowedCountries.length > 0}
                                summary={formatFilterCount(
                                    selectedAllowedCountries.length,
                                    "pays",
                                    "pays",
                                )}
                                testId="location-filter-field"
                            >
                                <div className="space-y-2">
                                    <Label className="text-[13px]">
                                        Pays de l&apos;article{" "}
                                        <span className="text-muted-foreground font-normal">
                                            (facultatif)
                                        </span>
                                    </Label>
                                    <CountryFilterPicker
                                        selected={selectedAllowedCountries}
                                        onChange={setSelectedAllowedCountries}
                                    />
                                    <input
                                        type="hidden"
                                        name="allowed_countries"
                                        value={selectedAllowedCountries.join(
                                            ",",
                                        )}
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        Tu ne reçois que les articles situés
                                        dans ces pays. Laisse vide pour tous les
                                        accepter.
                                    </p>
                                </div>
                            </ActiveFilterField>

                            <SellerQualityFilter
                                idPrefix="new-monitor"
                                enabled={sellerQualityEnabled}
                                rating={minSellerRating}
                                ratingCount={minSellerRatingCount}
                                onEnabledChange={setSellerQualityEnabled}
                                onRatingChange={setMinSellerRating}
                                onRatingCountChange={setMinSellerRatingCount}
                            />

                            {userRole === "admin" ? (
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="query_delay_ms"
                                        className="text-[13px]"
                                    >
                                        Délai entre deux vérifications
                                    </Label>
                                    <Input
                                        type="number"
                                        name="query_delay_ms"
                                        id="query_delay_ms"
                                        min={MIN_QUERY_DELAY_MS}
                                        max={MAX_QUERY_DELAY_MS}
                                        step={100}
                                        defaultValue={DEFAULT_QUERY_DELAY_MS}
                                        onInput={handleQueryDelayInput}
                                        onBlur={handleQueryDelayBlur}
                                        required
                                    />
                                    <p className="text-muted-foreground text-[12px]">
                                        En millisecondes. Minimum{" "}
                                        {MIN_QUERY_DELAY_MS} ms, maximum{" "}
                                        {MAX_QUERY_DELAY_MS} ms.
                                    </p>
                                </div>
                            ) : (
                                <input
                                    type="hidden"
                                    name="query_delay_ms"
                                    value={DEFAULT_QUERY_DELAY_MS}
                                />
                            )}

                            <QuietHoursSection compact />

                            {userRole === "admin" ? (
                                <FormSection
                                    compact
                                    id="monitor-proxy-source"
                                    title="Source des proxies"
                                    description="Les connexions utilisées pour vérifier Vinted."
                                    icon={Network}
                                    summary={selectedProxySummary}
                                >
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="proxy_group_id"
                                            className="text-[13px]"
                                        >
                                            Source des proxies
                                        </Label>
                                        {loading ? (
                                            <div className="bg-muted h-10 animate-pulse rounded-md" />
                                        ) : (
                                            <>
                                                {ownProxyUsage && (
                                                    <OwnProxyUsageSummary
                                                        usage={ownProxyUsage}
                                                    />
                                                )}
                                                <RegionPoolStatus
                                                    compact
                                                    freeProxy={freeProxy}
                                                    selectedRegion={
                                                        selectedRegion
                                                    }
                                                    onSelectRegion={
                                                        setSelectedRegion
                                                    }
                                                />
                                                <select
                                                    id="proxy_group_id"
                                                    name="proxy_group_id"
                                                    value={selectedProxyGroup}
                                                    onChange={(e) =>
                                                        setSelectedProxyGroup(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="border-input bg-background text-foreground focus-visible:ring-ring h-8 w-full min-w-0 rounded-md border px-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                                >
                                                    {(isFreeProxyAvailableForRegion ||
                                                        selectedProxyGroup ===
                                                            "free") && (
                                                        <option
                                                            value="free"
                                                            disabled={
                                                                !isFreeProxyAvailableForRegion
                                                            }
                                                        >
                                                            Proxies gratuits (
                                                            {
                                                                selectedRegionFreeProxyCount
                                                            }{" "}
                                                            fiables
                                                            {isFreeProxyAvailableForRegion
                                                                ? isFreeProxyReadyForRegion
                                                                    ? ""
                                                                    : ", recovering"
                                                                : ", disabled"}
                                                            )
                                                        </option>
                                                    )}
                                                    <option value="server">
                                                        Proxies du serveur
                                                    </option>
                                                    {proxyGroups.map((g) => (
                                                        <option
                                                            key={g.id}
                                                            value={g.id.toString()}
                                                        >
                                                            {g.name} (
                                                            {g.proxyCount}{" "}
                                                            proxies)
                                                        </option>
                                                    ))}
                                                </select>
                                                <p className="text-muted-foreground text-[12px]">
                                                    Utilise les proxies du
                                                    serveur ou ton propre
                                                    groupe.
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </FormSection>
                            ) : (
                                <input
                                    type="hidden"
                                    name="proxy_group_id"
                                    value="server"
                                />
                            )}

                            <FormSection
                                compact
                                id="monitor-preview"
                                title="Aperçu"
                                description="La recherche Vinted qui correspond à tes réglages."
                                defaultOpen={false}
                                icon={Eye}
                                summary="Lien Vinted"
                            >
                                <div className="space-y-2">
                                    <Label className="text-[13px]">
                                        Lien de la recherche
                                    </Label>
                                    <div className="border-border/70 bg-muted/20 rounded-xl border p-3">
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="text-muted-foreground text-[12px]">
                                                {queryAlternativeCount > 1
                                                    ? `Première de tes ${queryAlternativeCount} recherches.`
                                                    : "C'est exactement la recherche que SnipAlert surveille."}
                                            </p>
                                            <a
                                                href={previewUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="border-input bg-background text-foreground hover:bg-muted inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors"
                                            >
                                                Ouvrir
                                                <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                        </div>
                                        <div className="relative mt-3">
                                            <div className="border-border/70 bg-background overflow-x-auto rounded-lg border px-3 py-3 pr-12">
                                                <code className="text-foreground/90 block text-[11px] break-all whitespace-pre-wrap">
                                                    {previewUrl}
                                                </code>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleCopyPreviewUrl}
                                                className="border-border/70 bg-background text-muted-foreground hover:bg-muted hover:text-foreground absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md border transition-colors"
                                                aria-label="Copier le lien de la recherche"
                                                title="Copier le lien"
                                            >
                                                <Copy className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        {selectedCategoryLabels.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-1.5">
                                                {selectedCategoryLabels.map(
                                                    (label) => (
                                                        <span
                                                            key={label}
                                                            className="border-border/70 bg-background text-muted-foreground inline-flex items-center rounded-full border px-2 py-1 text-[11px]"
                                                        >
                                                            {label}
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </FormSection>
                        </FormSection>

                        <div className="space-y-3 border-t pt-4">
                            {createError && (
                                <p
                                    role="alert"
                                    className="text-destructive text-sm"
                                >
                                    {createError}
                                </p>
                            )}
                            <Button
                                size="sm"
                                type="submit"
                                className="w-full gap-1.5"
                                aria-busy={isCreating}
                                disabled={
                                    isCreating ||
                                    loading ||
                                    settingsLoadFailed ||
                                    (userRole === "free" &&
                                        !selectedProxyGroup) ||
                                    (selectedProxyGroup === "free" &&
                                        !isFreeProxyAvailableForRegion)
                                }
                            >
                                {isCreating ? (
                                    <LoaderCircle
                                        aria-hidden="true"
                                        className="size-3.5 animate-spin"
                                    />
                                ) : (
                                    <Plus
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                )}{" "}
                                {isCreating ? "Création…" : "Créer l'alerte"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
