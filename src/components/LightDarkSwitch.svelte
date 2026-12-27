<script lang="ts">
interface Props { initialMode?: string; english?: boolean }
let { initialMode = "light", english = false }: Props = $props();
import { AUTO_MODE, DARK_MODE, LIGHT_MODE } from "@constants/constants.ts";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "./NavIcon.svelte";
import {
	applyThemeToDocument,
	getStoredTheme,
	setTheme,
} from "@utils/setting-utils.ts";
import { onMount } from "svelte";
import type { LIGHT_DARK_MODE } from "@/types/config.ts";

let still = $state(false);
let open = $state(false);
function toggleMotion(){
 still = !still;
 document.documentElement.toggleAttribute("data-still", still);
 try { localStorage.setItem("still", String(still)); } catch {}
}
let mode: LIGHT_DARK_MODE = $state(initialMode as LIGHT_DARK_MODE);

onMount(() => {
	mode = getStoredTheme();
 try { still = localStorage.getItem("still")==="true"; } catch {}
	const darkModePreference = window.matchMedia("(prefers-color-scheme: dark)");
	const changeThemeWhenSchemeChanged: Parameters<
		typeof darkModePreference.addEventListener<"change">
	>[1] = (_e) => {
		applyThemeToDocument(mode);
	};
	darkModePreference.addEventListener("change", changeThemeWhenSchemeChanged);
	return () => {
		darkModePreference.removeEventListener(
			"change",
			changeThemeWhenSchemeChanged,
		);
	};
});

function switchScheme(newMode: LIGHT_DARK_MODE) {
	mode = newMode;
	setTheme(newMode);
}

function hidePanel(){ open=false; }
function toggleScheme(){
 if(matchMedia("(hover:hover)").matches && open){
   switchScheme(mode===LIGHT_MODE?DARK_MODE:mode===DARK_MODE?AUTO_MODE:LIGHT_MODE)
 }else open=!open
}
function showPanel(){if(matchMedia("(hover:hover)").matches)open=true}
</script>

<svelte:window onclick={(e)=>{if(!(e.target as Element)?.closest?.("#theme-menu"))hidePanel()}} onkeydown={(e)=>{if(e.key==="Escape")hidePanel()}}/>
<!-- z-50 make the panel higher than other float panels -->
<div id="theme-menu" class="relative z-50" role="menu" tabindex="-1" onmouseleave={()=>{if(matchMedia("(hover:hover)").matches)hidePanel()}}>
    <button aria-label={english?"Display settings":"显示设置"} aria-expanded={open} role="menuitem" class="relative btn-plain scale-animation rounded-lg h-11 w-11 active:scale-90" id="scheme-switch" onclick={toggleScheme} onmouseenter={showPanel}>
        <div class="absolute" class:opacity-0={mode !== LIGHT_MODE}>
            <Icon icon="sun" class="text-[1.25rem]"></Icon>
        </div>
        <div class="absolute" class:opacity-0={mode !== DARK_MODE}>
            <Icon icon="moon" class="text-[1.25rem]"></Icon>
        </div>
        <div class="absolute" class:opacity-0={mode !== AUTO_MODE}>
            <Icon icon="auto" class="text-[1.25rem]"></Icon>
        </div>
    </button>

    <div id="light-dark-panel" class:float-panel-closed={!open} class="absolute transition top-11 -right-2 pt-5" >
        <div class="card-base float-panel p-2">
            <button class="flex transition whitespace-nowrap items-center !justify-start w-full btn-plain scale-animation rounded-lg h-9 px-3 font-medium active:scale-95 mb-0.5"
                    class:current-theme-btn={mode === LIGHT_MODE}
                    onclick={() => switchScheme(LIGHT_MODE)}
            >
                <Icon icon="sun" class="text-[1.25rem] mr-3"></Icon>
                {english ? "Light" : i18n(I18nKey.lightMode)}
            </button>
            <button class="flex transition whitespace-nowrap items-center !justify-start w-full btn-plain scale-animation rounded-lg h-9 px-3 font-medium active:scale-95 mb-0.5"
                    class:current-theme-btn={mode === DARK_MODE}
                    onclick={() => switchScheme(DARK_MODE)}
            >
                <Icon icon="moon" class="text-[1.25rem] mr-3"></Icon>
                {english ? "Dark" : i18n(I18nKey.darkMode)}
            </button>
            <button class="flex transition whitespace-nowrap items-center !justify-start w-full btn-plain scale-animation rounded-lg h-9 px-3 font-medium active:scale-95"
                    class:current-theme-btn={mode === AUTO_MODE}
                    onclick={() => switchScheme(AUTO_MODE)}
            >
                <Icon icon="auto" class="text-[1.25rem] mr-3"></Icon>
                {english ? "System" : i18n(I18nKey.systemMode)}
            </button>
            <label class="flex whitespace-nowrap items-center gap-3 cursor-pointer px-3 h-10 border-t border-current/10">
                <input type="checkbox" checked={still} onchange={toggleMotion}/>
                {english?"Reduce motion":"减少动效"}
            </label>
        </div>
    </div>
</div>
