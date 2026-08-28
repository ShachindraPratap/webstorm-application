<script lang="ts">
    import Papa from "papaparse";
    import {
        type ScreenTimeRecord,
        type RawCSVRecord,
    } from "$lib/types.svelte";
    import { BarChart, defaultChartPadding } from "layerchart";
    import "@fontsource/lexend";

    let isDarkTheme = $state(false);
    let isLoading = $state(false);
    let userAppsScreenTime = $state<ScreenTimeRecord[]>([]);
    let sortedRecord = $derived(
        userAppsScreenTime.toSorted(
            (a, b) => a.durationMinutes - b.durationMinutes,
        ),
    );
    function toggleTheme() {
        isDarkTheme = !isDarkTheme;
    }

    function handleFileUpload(event: Event) {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];
        if (!file) return;
        isLoading = true;

        Papa.parse<RawCSVRecord>(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                userAppsScreenTime = results.data.map((row) => ({
                    appId: Number(row.appId),
                    appName: row.appName,
                    date: row.date,
                    categories: row.categories
                        ? row.categories.split("|").map((c) => c.trim())
                        : [],
                    durationMinutes: Number(row.durationMinutes),
                }));
                isLoading = false;
            },
        });
    }

    $effect(() => {
        const root = document.documentElement;
        if (isDarkTheme) {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
    });

    const data = [
        { apps: "browser", usageMinute: 200 },
        { apps: "vscode", usageMinute: 150 },
        { apps: "discord", usageMinute: 120 },
        { apps: "notepad", usageMinute: 100 },
        { apps: "other", usageMinute: 90 },
    ];
</script>

<main>
    <div class="navigation-bar">
        <input type="file" accept=".csv" onchange={handleFileUpload} />
        <div class="dashboard-title">Daily Screen Time</div>
        <button class="dashboard-button" onclick={toggleTheme}>
            {#if isDarkTheme}
                dark mode
            {:else}
                light mode
            {/if}
        </button>
    </div>
    {#if userAppsScreenTime?.length === 0}
        <div>no apps displayed.</div>
    {:else}
        <div class="daily-usage-grid">
            {#each userAppsScreenTime as userAppScreenTime (userAppScreenTime?.appId)}
                <div>
                    {userAppScreenTime.appId}
                    {userAppScreenTime.appName}
                    {userAppScreenTime.categories}
                    {userAppScreenTime.date}
                    {userAppScreenTime.durationMinutes}
                </div>
            {/each}
        </div>
    {/if}
    <div class="top-apps-and-chart-container">
        <div class="top-apps-container">
            <div class="top-apps-label">top apps</div>
            <hr>
            <div>
                {#each sortedRecord as userAppScreenTime (userAppScreenTime?.appId)}
                    <div>
                        {userAppScreenTime.appName}
                        {userAppScreenTime.durationMinutes}
                    </div>
                {/each}
            </div>
        </div>
        <BarChart
            {data}
            x="usageMinute"
            y="apps"
            yRange={({ height }) => [height / 5, height / 2]}
            c="apps"
            cRange={["var(--primary)", "var(--secondary)", "var(--tertiary)"]}
            radial
            orientation="horizontal"
            grid={{ bandAlign: "between" }}
            padding={defaultChartPadding({ top: 15, bottom: 15 })}
            height={400}
        />
    </div>
</main>

<style>
    :root {
        color: var(--on-surface);
        background-color: var(--surface);
        font-family: lexend;
    }
    .navigation-bar {
        display: flex;
        justify-content: space-between;
    }
    .daily-usage-grid {
        background-color: var(--surface-container);
        padding: 0.8rem;
        border-radius: 2rem;
    }
    .dashboard-title {
        font-size: 2rem;
    }
    .dashboard-button {
        color: var(--on-primary);
        background-color: var(--primary);
        font-family: lexend;
        font-weight: 800;
        font-size: 1rem;
        padding: 0.8rem;
        border: none;
        border-radius: 2rem;
    }
    .top-apps-and-chart-container {
        display: flex;
        flex-direction: row;
    }
    .top-apps-label{
        font-size: 1.5rem;
        font-weight: 800;
    }
    .top-apps-container {
        background-color: var(--surface-container);
        width: 400px;
        padding: 1rem;
        margin: 1rem;
        border-radius: 2rem;
    }
</style>
