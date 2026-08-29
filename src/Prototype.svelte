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
        const formattedDate: string = `${dd}-${mm}-${yyyy}`;
        return formattedDate;
    })();

    const days: string[] = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ];
    const months: string[] = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    let isDarkTheme = $state(false);
    let isLoading = $state(false);
    let todayScreenTime = $state(0);
    let userAppsScreenTime = $state<ScreenTimeRecord[]>([]);
    let sortedRecord = $derived(
        userAppsScreenTime.toSorted(
            (a, b) => b.durationMinutes - a.durationMinutes,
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

    function findTodayScreenTime() {
        for (const record of userAppsScreenTime) {
            if (record.date === formattedToday) {
                todayScreenTime += record.durationMinutes;
            }
        }
    }

    $effect(() => {
        findTodayScreenTime();
    });

    $effect(() => {
        const root = document.documentElement;
        if (isDarkTheme) {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
    });

    let data = [
        { apps: "browser", usageMinute: 200 },
        { apps: "vscode", usageMinute: 150 },
        { apps: "discord", usageMinute: 120 },
        { apps: "notepad", usageMinute: 100 },
        { apps: "other", usageMinute: 90 },
    ];
    function pushUsageData() {
        for (const record of userAppsScreenTime) {
            data.push({
                apps: record.appName,
                usageMinute: record.durationMinutes,
            });
        }
    }

    $effect(() => {
        pushUsageData();
    });
</script>

<main>
    <div class="navigation-bar">
        <input
            class="dashboard-file-input"
            type="file"
            accept=".csv"
            onchange={handleFileUpload}
        />
        <div class="dashboard-title">Daily Screen Time</div>
        <button class="dashboard-button" onclick={toggleTheme}>
            {#if isDarkTheme}
                dark mode
            {:else}
                light mode
            {/if}
        </button>
    </div>
    <div style="display:flex;flex-direction: column;">
        <div class="screen-time">
            <div style="font-size:1.4rem;">
                <span style="font-weight:800;"
                    >{days[today.getDay()]}, {months[today.getMonth()]}
                    {today.getDate()}</span
                ><br />
            </div>
            <span
                style="
        font-size: 3rem;
        font-weight: bold;
        padding: 0.5rem;
        border-radius: 2rem;
        margin: 0.6rem;">{todayScreenTime / 1000}m</span
            > <span style="font-size:0.8rem;">total screen time</span>
        </div>
    </div>
    {#if userAppsScreenTime?.length === 0}
        <div>no apps displayed.</div>
    {:else}
        <div class="daily-usage-grid">
            Daily Apps:
            {#each userAppsScreenTime as userAppScreenTime (userAppScreenTime?.appId)}
                <div class="daily-usage-grid-components">
                    {userAppScreenTime.appId}
                    {userAppScreenTime.appName}
                    {userAppScreenTime.categories}
                    {userAppScreenTime.date}
                    {userAppScreenTime.durationMinutes} Minutes
                </div>
            {/each}
        </div>
    {/if}
    <div class="top-apps-and-chart-container">
        <div class="top-apps-container">
            <div class="top-apps-label">top apps</div>
            <hr />
            <div>
                {#each sortedRecord as userAppScreenTime (userAppScreenTime?.appId)}
                    <div>
                        <div
                            style="display:flex;justify-content:space-between;"
                        >
                            <span> {userAppScreenTime.appName}</span>
                            <span>{userAppScreenTime.durationMinutes} m</span>
                        </div>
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
        background-color: var(--primary-container);
        display: flex;
        justify-content: space-between;
        margin: 0.6rem;
        padding: 0.4rem;
        border-radius: 2rem;
    }
    .dashboard-file-input {
        color: var(--on-primary-container);
        font-family: lexend;
    }
    .dashboard-file-input::file-selector-button {
        color: var(--on-primary);
        background-color: var(--primary);
        font-family: lexend;
        font-weight: 800;
        font-size: 1rem;
        padding: 0.8rem;
        border: none;
        border-radius: 2rem;
    }
    .daily-usage-grid {
        background-color: var(--surface-container);
        padding: 1.2rem;
        border-radius: 2rem;
        margin: 0.6rem;
    }
    .daily-usage-grid-components {
        font-size: 1.2rem;
        display: flex;
        margin: 0.2rem;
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
        align-items: center;
        margin: 0.6rem;
    }
    .top-apps-label {
        font-size: 1.5rem;
        font-weight: 800;
    }
    .top-apps-container {
        background-color: var(--surface-container);
        width: 400px;
        padding: 1rem;
        margin: 1rem;
        border-radius: 2rem;
        height: fit-content;
        margin: 0.6rem;
    }
    .screen-time {
        color: var(--on-primary-container);
        background-color: var(--primary-container);
        font-size: 3rem;
        padding: 0.5rem;
        border-radius: 2rem;
        margin: 0.6rem;
    }
</style>
