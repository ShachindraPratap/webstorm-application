<script lang="ts">
    import Papa from "papaparse";
    import {
        type ScreenTimeRecord,
        type RawCSVRecord,
    } from "$lib/types.svelte";
    import { BarChart, defaultChartPadding } from "layerchart";
    import "@fontsource/lexend";

    const today: Date = new Date();
    let formattedToday = (() => {
        const yyyy: number = today.getFullYear();
        const mm: string = String(today.getMonth() + 1).padStart(2, "0");
        const dd: string = String(today.getDate()).padStart(2, "0");
        return `${dd}-${mm}-${yyyy}`;
    })();

    let isDarkTheme = $state(false);
    let isLoading = $state(false);
    let userAppsScreenTime = $state<ScreenTimeRecord[]>([]);

    let sortedRecord = $derived(
        userAppsScreenTime.toSorted(
            (a, b) => b.durationMinutes - a.durationMinutes,
        ),
    );

    let todayScreenTime = $derived(
        userAppsScreenTime
            .filter((record) => record.date === formattedToday)
            .reduce((acc, record) => acc + record.durationMinutes, 0)
    );

    let chartData = $derived([
        ...userAppsScreenTime.map((r) => ({
            apps: r.appName,
            usageMinute: r.durationMinutes,
        })),
    ]);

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
</script>

<main class="dashboard-layout">
    <nav class="navigation-bar">
        <div class="file-upload-wrapper">
            <input
                class="dashboard-file-input"
                type="file"
                accept=".csv"
                onchange={handleFileUpload}
            />
        </div>
        <h1 class="dashboard-title">Daily Screen Time</h1>
        <button class="dashboard-button" onclick={toggleTheme}>
            <span class="button-icon">{isDarkTheme ? '🌙' : '☀️'}</span>
            {isDarkTheme ? 'Dark Mode' : 'Light Mode'}
        </button>
    </nav>

    <div class="metrics-grid">
        <div class="stat-card hero-card">
            <div class="stat-header">
                <span class="stat-label">Today's Date</span>
                <span class="date-badge">{formattedToday}</span>
            </div>
            <div class="stat-body">
                <span class="stat-caption">Total Screen Time</span>
                <div class="screen-time-display">
                    <span class="time-value">{todayScreenTime}</span>
                    <span class="time-unit">Minutes</span>
                </div>
            </div>
        </div>
    </div>

    {#if userAppsScreenTime?.length === 0}
        <div class="empty-state-card">
            <div class="empty-icon">📂</div>
            <p>No app usage data available. Upload a CSV file to get started.</p>
        </div>
    {:else}
        <section class="card-container">
            <h2 class="section-title">Daily Usage Breakdown</h2>
            <div class="daily-usage-grid">
                {#each userAppsScreenTime as userAppScreenTime (userAppScreenTime?.appId)}
                    <div class="daily-usage-card">
                        <div class="app-header">
                            <span class="app-id">#{userAppScreenTime.appId}</span>
                            <span class="app-name">{userAppScreenTime.appName}</span>
                        </div>
                        <div class="app-meta">
                            {#if userAppScreenTime.categories.length}
                                <div class="category-tags">
                                    {#each userAppScreenTime.categories as category}
                                        <span class="tag">{category}</span>
                                    {/each}
                                </div>
                            {/if}
                            <span class="duration-badge">{userAppScreenTime.durationMinutes} m</span>
                        </div>
                    </div>
                {/each}
            </div>
        </section>
    {/if}

    <div class="top-apps-and-chart-container">
        <section class="top-apps-container">
            <div class="top-apps-label">Top Apps</div>
            <div class="apps-list">
                {#each sortedRecord as userAppScreenTime (userAppScreenTime?.appId)}
                    <div class="app-row">
                        <span class="app-row-name">{userAppScreenTime.appName}</span>
                        <span class="app-row-time">{userAppScreenTime.durationMinutes} mins</span>
                    </div>
                {/each}
            </div>
        </section>

        <section class="chart-container">
            <BarChart
                data={chartData}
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
        </section>
    </div>
</main>

<style>
    :root {
        --primary: #6366f1;
        --primary-hover: #4f46e5;
        --primary-container: #ffffff;
        --on-primary-container: #1e293b;
        --surface: #f8fafc;
        --surface-container: #ffffff;
        --on-surface: #0f172a;
        --secondary: #ec4899;
        --on-secondary: #ffffff;
        --tertiary: #10b981;
        --shadow-sm: 0 2px 4px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06);
        --shadow-md: 0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.04);
        --shadow-lg: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);
        --radius-lg: 1.25rem;
        --radius-full: 9999px;
        font-family: 'Lexend', sans-serif;
    }

    :global(.dark) {
        --primary: #818cf8;
        --primary-hover: #6366f1;
        --primary-container: #1e293b;
        --on-primary-container: #f8fafc;
        --surface: #0f172a;
        --surface-container: #1e293b;
        --on-surface: #f8fafc;
        --secondary: #f472b6;
        --shadow-sm: 0 2px 4px rgba(0,0,0,0.3);
        --shadow-md: 0 10px 15px -3px rgba(0,0,0,0.4);
        --shadow-lg: 0 20px 25px -5px rgba(0,0,0,0.5);
    }

    .dashboard-layout {
        max-width: 1200px;
        margin: 0 auto;
        padding: 1.5rem;
        background-color: var(--surface);
        color: var(--on-surface);
        min-height: 100vh;
    }

    /* Navigation Bar */
    .navigation-bar {
        background-color: var(--primary-container);
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1.25rem;
        border-radius: var(--radius-full);
        box-shadow: var(--shadow-md);
        margin-bottom: 2rem;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .dashboard-title {
        font-size: 1.5rem;
        font-weight: 700;
        margin: 0;
        background: linear-gradient(135deg, var(--primary), var(--secondary));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .dashboard-file-input::file-selector-button {
        color: #ffffff;
        background-color: var(--primary);
        font-family: inherit;
        font-weight: 600;
        font-size: 0.875rem;
        padding: 0.6rem 1.25rem;
        border: none;
        border-radius: var(--radius-full);
        cursor: pointer;
        box-shadow: var(--shadow-sm);
        transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
    }

    .dashboard-file-input::file-selector-button:hover {
        background-color: var(--primary-hover);
        transform: translateY(-1px);
        box-shadow: var(--shadow-md);
    }

    .dashboard-button {
        color: #ffffff;
        background-color: var(--primary);
        font-family: inherit;
        font-weight: 600;
        font-size: 0.875rem;
        padding: 0.6rem 1.25rem;
        border: none;
        border-radius: var(--radius-full);
        cursor: pointer;
        box-shadow: var(--shadow-sm);
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
    }

    .dashboard-button:hover {
        background-color: var(--primary-hover);
        transform: translateY(-1px);
        box-shadow: var(--shadow-md);
    }

    .dashboard-button:active {
        transform: translateY(0);
    }

    /* Stat & Hero Cards */
    .stat-card {
        background: linear-gradient(135deg, var(--primary), var(--secondary));
        color: #ffffff;
        padding: 1.5rem;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-lg);
        margin-bottom: 2rem;
        position: relative;
        overflow: hidden;
    }

    .stat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }

    .stat-label {
        font-size: 0.875rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        opacity: 0.9;
    }

    .date-badge {
        background: rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(8px);
        padding: 0.25rem 0.75rem;
        border-radius: var(--radius-full);
        font-size: 0.875rem;
        font-weight: 600;
    }

    .screen-time-display {
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
    }

    .time-value {
        font-size: 3.5rem;
        font-weight: 800;
        line-height: 1;
    }

    .time-unit {
        font-size: 1.25rem;
        opacity: 0.9;
    }

    /* Cards & Containers */
    .card-container, .top-apps-container, .chart-container {
        background-color: var(--surface-container);
        padding: 1.5rem;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-md);
        border: 1px solid rgba(0, 0, 0, 0.05);
    }

    .section-title, .top-apps-label {
        font-size: 1.25rem;
        font-weight: 700;
        margin-top: 0;
        margin-bottom: 1rem;
    }

    /* Daily Usage Grid */
    .daily-usage-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 1rem;
    }

    .daily-usage-card {
        background-color: var(--surface);
        padding: 1rem;
        border-radius: 0.75rem;
        box-shadow: var(--shadow-sm);
        border: 1px solid rgba(0, 0, 0, 0.04);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .daily-usage-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
    }

    .app-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }

    .app-id {
        font-size: 0.75rem;
        opacity: 0.5;
        font-weight: 600;
    }

    .app-name {
        font-weight: 700;
        font-size: 1rem;
    }

    .app-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .tag {
        font-size: 0.7rem;
        background-color: rgba(99, 102, 241, 0.1);
        color: var(--primary);
        padding: 0.15rem 0.5rem;
        border-radius: var(--radius-full);
    }

    .duration-badge {
        font-weight: 700;
        font-size: 0.875rem;
        color: var(--secondary);
    }

    /* Layout Flex Split */
    .top-apps-and-chart-container {
        display: grid;
        grid-template-columns: 1fr 1.5fr;
        gap: 1.5rem;
        margin-top: 2rem;
    }

    @media (max-width: 768px) {
        .top-apps-and-chart-container {
            grid-template-columns: 1fr;
        }
    }

    .app-row {
        display: flex;
        justify-content: space-between;
        padding: 0.75rem 0;
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    }

    .app-row:last-child {
        border-bottom: none;
    }

    .app-row-name {
        font-weight: 500;
    }

    .app-row-time {
        font-weight: 700;
        color: var(--primary);
    }

    /* Empty State */
    .empty-state-card {
        background-color: var(--surface-container);
        padding: 3rem;
        text-align: center;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-sm);
        color: rgba(0,0,0,0.5);
    }

    .empty-icon {
        font-size: 2.5rem;
        margin-bottom: 0.5rem;
    }
</style>