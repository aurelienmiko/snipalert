"use client";

import { GuideHelpLink } from "@/components/guides/guide-help-link";

import {
    OwnProxyUsageSummary,
    type OwnProxyUsage,
} from "@/components/monitors/own-proxy-usage";

import {
    deleteMonitorAndReturn,
    updateMonitorAndReturn,
    testDiscordWebhook,
} from "@/actions/monitor";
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
    type VintedSearchImport,
} from "@/lib/vinted-url";
import {
    MAX_MONITOR_QUERY_LENGTH,
    parseMonitorQueries,
} from "@/lib/monitor-query";
import { parseMonitorAntiKeywords } from "@/lib/monitor-anti-keywords";
import { hasVideoGamePlatformCatalog } from "@/lib/video-game-platforms";
import {
    ArrowLeft,
    Bell,
    Copy,
    Eye,
    ExternalLink,
    Loader2,
    Network,
    Save,
    Send,
    Settings2,
    SlidersHorizontal,
    Trash2,
} from "lucide-react";
import Link from "next/link";
import {
    useState,
    useEffect,
    useCallback,
    type FocusEvent,
    type FormEvent,
} from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

type ProxyGroupOption = {
    id: number;
    name: string;
    proxyCount: number;
};

type MonitorData = {
    id: number;
    name: string;
    query: string;
    title_only: boolean;
    anti_keywords: string | null;
    query_delay_ms: number;
    quiet_hours_enabled: boolean;
    quiet_hours_start_minute: number;
    quiet_hours_end_minute: number;
    quiet_hours_mode: "pause" | "slow";
    quiet_hours_delay_ms: number;
    quiet_hours_timezone: string;
    price_min: number | null;
    price_max: number | null;
    size_id: string | null;
    catalog_ids: string | null;
    brand_ids: string | null;
    color_ids: string | null;
    status_ids: string | null;
    video_game_platform_ids: string | null;
    vinted_extra_params: string | null;
    region: string;
    allowed_countries: string | null;
    min_seller_rating: number | null;
    min_seller_rating_count: number | null;
    min_deal_percent: number | null;
    alert_without_estimate: boolean;
    discord_webhook: string | null;
    telegram_active: boolean;
    proxy_group_id: number | null;
    proxy_source: string;
};

export default function EditMonitorPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const monitorId = Number(params.id);
    const returnTo =
        searchParams.get("from") === "dashboard" ? "dashboard" : "detail";
    const backHref =
        returnTo === "dashboard" ? "/dashboard" : `/monitors/${monitorId}`;

    const [monitor, setMonitor] = useState<MonitorData | null>(null);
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
    const [selectedRegion, setSelectedRegion] = useState<string>("de");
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

    const handleCategoryChange = useCallback((ids: string[]) => {
        setSelectedCategories(ids);
        if (!hasVideoGamePlatformCatalog(ids)) {
            setSelectedPlatforms([]);
        }
    }, []);

    const handleVintedUrlImport = useCallback(
        (imported: VintedSearchImport) => {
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
            fetch(`/api/monitors/${monitorId}`).then((r) => r.json()),
            fetch("/api/proxy-groups").then((r) => r.json()),
            fetch("/api/telegram/connection").then((r) => r.json()),
        ])
            .then(([monitorData, proxyData, telegramData]) => {
                if (cancelled) return;
                const m = monitorData.monitor;
                if (m) {
                    setMonitor(m);
                    setQuery(m.query || "");
                    setTitleOnly(Boolean(m.title_only));
                    setAntiKeywordCount(
                        parseMonitorAntiKeywords(m.anti_keywords || "").length,
                    );
                    setPriceMin(m.price_min != null ? String(m.price_min) : "");
                    setPriceMax(m.price_max != null ? String(m.price_max) : "");
                    setSellerQualityEnabled(
                        m.min_seller_rating != null &&
                            m.min_seller_rating_count != null,
                    );
                    setMinSellerRating(m.min_seller_rating ?? 4.5);
                    setMinSellerRatingCount(m.min_seller_rating_count ?? 5);
                    setSelectedSizes(
                        m.size_id ? m.size_id.split(",").filter(Boolean) : [],
                    );
                    setSelectedCategories(
                        m.catalog_ids
                            ? m.catalog_ids.split(",").filter(Boolean)
                            : [],
                    );
                    setSelectedBrands(
                        m.brand_ids
                            ? m.brand_ids.split(",").filter(Boolean)
                            : [],
                    );
                    setSelectedColors(
                        m.color_ids
                            ? m.color_ids.split(",").filter(Boolean)
                            : [],
                    );
                    setSelectedStatuses(
                        m.status_ids
                            ? m.status_ids.split(",").filter(Boolean)
                            : [],
                    );
                    setSelectedPlatforms(
                        m.video_game_platform_ids
                            ? m.video_game_platform_ids
                                  .split(",")
                                  .filter(Boolean)
                            : [],
                    );
                    setVintedExtraParams(m.vinted_extra_params || "");
                    setSelectedRegion(m.region || "de");
                    setSelectedAllowedCountries(
                        m.allowed_countries
                            ? m.allowed_countries.split(",").filter(Boolean)
                            : [],
                    );
                    setSelectedProxyGroup(
                        m.proxy_source === "free"
                            ? "free"
                            : m.proxy_group_id
                              ? m.proxy_group_id.toString()
                              : "server",
                    );
                    setWebhookUrl(m.discord_webhook || "");
                    setTelegramEnabled(
                        Boolean(m.telegram_active && telegramData.connected),
                    );
                }
                setOwnProxyUsage(proxyData.ownProxyUsage ?? null);
                setProxyGroups(proxyData.groups || []);
                setUserRole(proxyData.role || "free");
                setFreeProxy(
                    proxyData.freeProxy || {
                        enabled: false,
                        activeCount: 0,
                        minActivePerRegion: 25,
                        regions: {},
                    },
                );
                setHasTelegramConnection(Boolean(telegramData.connected));
                setLoading(false);
            })
            .catch(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [monitorId]);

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

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
        );
    }

    if (!monitor) {
        return (
            <div className="text-muted-foreground py-20 text-center">
                Alerte introuvable.
            </div>
        );
    }

    const handleDelete = async () => {
        await toast.promise(deleteMonitorAndReturn(monitorId), {
            loading: "Suppression…",
            success: "Alerte supprimée",
            error: "L'alerte n'a pas pu être supprimée",
        });

        router.push("/dashboard");
        router.refresh();
    };

    const handleSave = async (formData: FormData) => {
        const savePromise = updateMonitorAndReturn(monitorId, formData).then(
            (result) => {
                if (!result.success) throw new Error(result.message);
                return result;
            },
        );

        await toast.promise(savePromise, {
            loading: "Enregistrement…",
            success: (result) =>
                result.rewardNotice
                    ? `${result.rewardNotice.title}: ${result.rewardNotice.message}`
                    : result.pausedByOwnProxyLimit
                      ? "Alerte enregistrée et mise en pause : tu as atteint ta limite avec tes propres proxies."
                      : result.pausedByFreeProxyLimit
                        ? "Alerte enregistrée et mise en pause : tu as atteint ta limite avec les proxies gratuits"
                        : "Enregistré",
            error: (error) =>
                error instanceof Error
                    ? error.message
                    : "Les modifications n'ont pas pu être enregistrées",
        });

        const result = await savePromise;
        router.push(result.redirectTo);
        router.refresh();
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex items-center gap-3">
                <Button
                    asChild
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                >
                    <Link
                        href={backHref}
                        aria-label={
                            returnTo === "dashboard"
                                ? "Retour au tableau de bord"
                                : "Retour à l'alerte"
                        }
                    >
                        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Modifier l&apos;alerte
                    </h1>
                    <p className="text-muted-foreground mt-0.5 text-sm">
                        Réglages de « {monitor.name} ».
                    </p>
                </div>
            </div>

            <Card className="border-0 bg-transparent py-0 shadow-none">
                <CardContent className="p-0">
                    <form action={handleSave} className="space-y-6">
                        <input
                            type="hidden"
                            name="return_to"
                            value={returnTo}
                        />
                        <VintedUrlImporter
                            idPrefix="edit-monitor"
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
                                    defaultValue={monitor.name}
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
                                        name="anti_keywords"
                                        defaultValue={monitor.anti_keywords}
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
                                    onChange={setSelectedRegion}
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
                                        region={selectedRegion}
                                        selected={selectedSizes}
                                        onChange={setSelectedSizes}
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

                            <DealAlertField
                                key={monitor.id}
                                defaultPercent={monitor.min_deal_percent}
                                defaultAlertWithoutEstimate={
                                    monitor.alert_without_estimate
                                }
                            />
                        </FormSection>

                        <FormSection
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
                                idPrefix="edit-monitor"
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
                                        defaultValue={
                                            monitor.query_delay_ms ??
                                            DEFAULT_QUERY_DELAY_MS
                                        }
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

                            <QuietHoursSection
                                defaultValue={{
                                    enabled: monitor.quiet_hours_enabled,
                                    startMinute:
                                        monitor.quiet_hours_start_minute,
                                    endMinute: monitor.quiet_hours_end_minute,
                                    mode: monitor.quiet_hours_mode,
                                    delayMs: monitor.quiet_hours_delay_ms,
                                    timezone: monitor.quiet_hours_timezone,
                                }}
                            />

                            {userRole === "admin" ? (
                                <FormSection
                                    id="monitor-proxy-source"
                                    title="Source des proxies"
                                    description="Les connexions utilisées pour vérifier Vinted."
                                    icon={Network}
                                    summary={selectedProxySummary}
                                >
                                    <div className="space-y-2">
                                        <Label className="text-[13px]">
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
                                                    freeProxy={freeProxy}
                                                    selectedRegion={
                                                        selectedRegion
                                                    }
                                                    onSelectRegion={
                                                        setSelectedRegion
                                                    }
                                                />
                                                <select
                                                    name="proxy_group_id"
                                                    value={selectedProxyGroup}
                                                    onChange={(e) =>
                                                        setSelectedProxyGroup(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="border-input bg-background text-foreground h-10 w-full rounded-md border px-3 text-[13px] focus:ring-2 focus:ring-slate-900 focus:ring-offset-1 focus:outline-none"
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

                        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                            <Button
                                type="button"
                                onClick={handleDelete}
                                variant="outline"
                                className="w-full gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 sm:w-auto"
                            >
                                <Trash2 className="h-4 w-4" /> Supprimer
                                l&apos;alerte
                            </Button>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Button
                                    asChild
                                    variant="outline"
                                    className="w-full sm:w-auto"
                                >
                                    <Link href={backHref}>Annuler</Link>
                                </Button>
                                <Button
                                    type="submit"
                                    className="w-full gap-1.5 sm:w-auto"
                                    disabled={
                                        userRole === "admin" &&
                                        selectedProxyGroup === "free" &&
                                        !isFreeProxyAvailableForRegion
                                    }
                                >
                                    <Save className="h-4 w-4" /> Enregistrer
                                </Button>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
