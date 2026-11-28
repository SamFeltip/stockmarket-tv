import { useEffect } from "react";

export type Box = { left: number; top: number; width: number; height: number };
export function directionalTarget(boxes: Box[], current: number, key: string) {
    const source = boxes[current];
    if (!source) return 0;
    const horizontal = key === "ArrowLeft" || key === "ArrowRight";
    const sign = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
    const x = source.left + source.width / 2;
    const y = source.top + source.height / 2;
    let best = current;
    let score = Infinity;
    boxes.forEach((box, index) => {
        if (index === current) return;
        const dx = box.left + box.width / 2 - x;
        const dy = box.top + box.height / 2 - y;
        const forward = (horizontal ? dx : dy) * sign;
        const sideways = Math.abs(horizontal ? dy : dx);
        if (forward < 1) return;
        const candidate = forward + sideways * 3;
        if (candidate < score) { score = candidate; best = index; }
    });
    return best;
}

export function homeActionTarget(current: number, key: string, actions: number[], firstRecent: number) {
    const action = actions.indexOf(current);
    if (action < 0) return undefined;
    if (key === "ArrowDown" && firstRecent >= 0) return firstRecent;
    if (key === "ArrowLeft") return actions[Math.max(0, action - 1)];
    if (key === "ArrowRight") return actions[Math.min(actions.length - 1, action + 1)];
}

export function useRemote(onBack: () => void, screen: string) {
    useEffect(() => {
        document.documentElement.dataset.tvScreen = screen;
        const selector = "button:not(:disabled), input:not(:disabled), [tabindex='0']";
        const visible = () => [...(document.querySelector("dialog[open]") ?? document).querySelectorAll<HTMLElement>(selector)]
            .filter((el) => el.getBoundingClientRect().width > 0 && !el.closest("[inert], .history-group[aria-hidden='true']"));
        const focus = () => {
            if (!visible().includes(document.activeElement as HTMLElement)) visible()[0]?.focus();
        };
        const frame = requestAnimationFrame(focus);
        const observer = new MutationObserver(focus);
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "open"] });
        const handler = (event: KeyboardEvent) => {
            if (event.key === "Escape" || event.key === "BrowserBack") {
                event.preventDefault();
                const dialog = document.querySelector<HTMLDialogElement>("dialog[open]");
                if (dialog) dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
                else onBack();
                return;
            }
            if (!event.key.startsWith("Arrow")) return;
            const policy = document.activeElement?.closest<HTMLElement>(".policy-content");
            if (policy && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
                const down = event.key === "ArrowDown";
                if (down ? policy.scrollTop + policy.clientHeight < policy.scrollHeight - 1 : policy.scrollTop > 0) {
                    event.preventDefault();
                    policy.scrollBy({ top: policy.clientHeight * (down ? .65 : -.65) });
                    return;
                }
            }
            const history = document.activeElement?.closest<HTMLElement>(".history-viewport");
            if (history && !history.closest(".stock-history-strip") && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
                event.preventDefault();
                history.scrollBy({ left: history.clientWidth * (event.key === "ArrowRight" ? .4 : -.4) });
                return;
            }
            const feed = document.activeElement?.closest<HTMLElement>(".feed-entries");
            if (feed && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
                const down = event.key === "ArrowDown";
                const canScroll = down ? feed.scrollTop + feed.clientHeight < feed.scrollHeight - 1 : feed.scrollTop > 0;
                if (canScroll) {
                    event.preventDefault();
                    feed.scrollBy({ top: (down ? 1 : -1) * feed.clientHeight * 0.6 });
                    return;
                }
            }
            // Text fields accept normal typing; D-pad can still leave them in any direction.
            const elements = visible();
            const current = elements.indexOf(document.activeElement as HTMLElement);
            const actions = elements.flatMap((el, index) => el.closest(".home-content") ? [index] : []);
            const index = homeActionTarget(current, event.key, actions, elements.findIndex((el) => el.closest(".recents")))
                ?? directionalTarget(elements.map((el) => el.getBoundingClientRect()), current, event.key);
            const target = elements[index];
            event.preventDefault();
            target?.focus();
            target?.scrollIntoView({ block: "nearest", inline: "nearest" });
        };
        document.addEventListener("keydown", handler);
        return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener("keydown", handler); };
    }, [onBack, screen]);
}
