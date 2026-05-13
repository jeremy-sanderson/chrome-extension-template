export default defineBackground(() => {
  console.log("[extension-template] background started", {
    id: browser.runtime.id,
  });
});
