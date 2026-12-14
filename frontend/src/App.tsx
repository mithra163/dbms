import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AITeacherProvider } from "@/features/ai-teacher";
import { LearningProgressProvider } from "@/features/learning";
import { useHealthCheck } from "@/hooks/useHealthCheck";
import { AppLayout } from "@/layouts/AppLayout";
import { AiTeacherPage } from "@/pages/AiTeacherPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { LearnDbmsPage } from "@/pages/LearnDbmsPage";
import { PlaygroundPage } from "@/pages/PlaygroundPage";
import { ProgressPage } from "@/pages/ProgressPage";
import { TopicLessonPage } from "@/pages/TopicLessonPage";

export function App() {
  const health = useHealthCheck();

  return (
    <LearningProgressProvider>
      <AITeacherProvider aiConfigured={health.data?.ai.configured ?? null}>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout health={health} />}>
              <Route index element={<DashboardPage health={health} />} />
              <Route path="learn" element={<LearnDbmsPage />} />
              <Route
                path="learn/:chapterId/:topicId"
                element={<TopicLessonPage />}
              />
              <Route
                path="playground"
                element={<PlaygroundPage health={health} />}
              />
              <Route
                path="ai-teacher"
                element={<AiTeacherPage health={health} />}
              />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AITeacherProvider>
    </LearningProgressProvider>
  );
}

export default App;
