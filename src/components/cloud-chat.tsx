"use client";

import { DeskHeroArt, DeskWordmark } from "@/components/desk-brand";
import { usePersistedModel } from "@/hooks/use-persisted-model";
import { MODEL_OPTIONS } from "@/lib/models";
import { OPENUI_LOGO, STARTERS } from "@/lib/starters";
import JournalLink from "@/components/journal-link";
import { library } from "@/lib/library";
import { DESK_DARK, DESK_LIGHT } from "@/lib/desk-theme";
import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import {
  AgentInterface,
  fetchLLM,
  langGraphAdapter,
  langGraphMessageFormat,
  ModelSwitcher,
  useOpenuiCloudStorage,
  useThemeModePreference,
} from "@openuidev/react-ui";

export default function CloudChat() {
  // Follows the system theme until the footer toggle is first used, then
  // remembers the choice.
  const { setPreference, mode } = useThemeModePreference();
  const [selectedModel, setSelectedModel] = usePersistedModel();
  // The /api/chat route runs the LangGraph agent in-process and streams its
  // native `messages`-mode SSE. Outgoing messages are converted to LangChain
  // shape here so the route can pass them to the graph as-is.
  const llm = fetchLLM({
    url: "/api/chat",
    streamAdapter: langGraphAdapter(),
    messageFormat: langGraphMessageFormat,
    body: { model: selectedModel },
  });

  const storage = useOpenuiCloudStorage({
    token: "/api/frontend-token",
    apiBaseUrl: "https://api.thesys.dev",
    features: { artifact: false },
  });

  return (
    <div className={`dd-root ${mode === "dark" ? "dd-dark" : "dd-light"}`}>
      <ThemeProvider mode={mode} lightTheme={DESK_LIGHT} darkTheme={DESK_DARK}>
      <AgentInterface
        storage={storage}
        llm={llm}
        componentLibrary={library}
        logoUrl={OPENUI_LOGO}
        theme={{ mode }}
        starters={STARTERS}
      >
        <AgentInterface.SidebarHeader agentName={<DeskWordmark />} />
        <AgentInterface.SidebarFooter>
          <JournalLink />
          <AgentInterface.ThemeModeToggle mode={mode} onModeChange={setPreference} />
        </AgentInterface.SidebarFooter>
        <AgentInterface.MobileHeader
          agentName=""
          logo={
            <ModelSwitcher
              models={MODEL_OPTIONS}
              value={selectedModel}
              onValueChange={setSelectedModel}
            />
          }
        />
        <AgentInterface.ThreadHeader
          showChatTitle={false}
          start={
            <ModelSwitcher
              models={MODEL_OPTIONS}
              value={selectedModel}
              onValueChange={setSelectedModel}
            />
          }
        />
        <AgentInterface.Welcome
          image={<DeskHeroArt />}
          title="What are you deciding?"
          description="Get a screen you can tune. Seal your pick. Come back and learn if you were right."
          starterVariant="card"
          glowAnimation
        />
      </AgentInterface>
      </ThemeProvider>
    </div>
  );
}
