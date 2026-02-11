import React, { useEffect, useState, useCallback, useRef } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { WebView } from "react-native-webview";
import { Course } from "../../src/types/course";
import { ICourseService } from "../../src/strategies/interfaces/ICourseService";
import { ServiceContainer } from "../../src/strategies/container";
import { SERVICE_KEYS } from "../../src/utils/constants";
import { useAuthContext } from "../../src/store/authStore";
import { LoadingView } from "../../src/components/LoadingView";
import { ErrorView } from "../../src/components/ErrorView";
import { formatPrice } from "../../src/utils/helpers";

function generateCourseHtml(course: Course): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${course.title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #F9FAFB; color: #1F2937; padding: 20px; }
    .header { background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; padding: 24px; border-radius: 16px; margin-bottom: 20px; }
    .header h1 { font-size: 22px; margin-bottom: 8px; line-height: 1.3; }
    .header .meta { font-size: 13px; opacity: 0.9; }
    .card { background: white; border-radius: 12px; padding: 20px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .card h2 { font-size: 16px; color: #4F46E5; margin-bottom: 12px; }
    .card p { font-size: 14px; line-height: 1.6; color: #4B5563; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
    .info-item { background: white; border-radius: 12px; padding: 16px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .info-item .label { font-size: 11px; color: #9CA3AF; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-item .value { font-size: 18px; font-weight: 700; color: #1F2937; margin-top: 4px; }
    .instructor { display: flex; align-items: center; gap: 12px; }
    .instructor img { width: 48px; height: 48px; border-radius: 50%; }
    .instructor .name { font-weight: 600; font-size: 15px; }
    .instructor .role { font-size: 12px; color: #9CA3AF; }
    .module { padding: 14px 0; border-bottom: 1px solid #F3F4F6; display: flex; justify-content: space-between; align-items: center; }
    .module:last-child { border-bottom: none; }
    .module .title { font-size: 14px; font-weight: 500; }
    .module .duration { font-size: 12px; color: #9CA3AF; }
    .badge { display: inline-block; background: #EEF2FF; color: #4F46E5; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    #user-info { background: #F0FDF4; border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 13px; color: #166534; }
  </style>
</head>
<body>
  <div id="user-info">Loading user info...</div>

  <div class="header">
    <span class="badge" style="background: rgba(255,255,255,0.2); color: white;">${course.category}</span>
    <h1 style="margin-top: 12px;">${course.title}</h1>
    <div class="meta">${course.instructor.name} &bull; ${course.duration || 'Self-paced'}</div>
  </div>

  <div class="info-grid">
    <div class="info-item">
      <div class="label">Price</div>
      <div class="value" style="color: #4F46E5;">${formatPrice(course.price)}</div>
    </div>
    <div class="info-item">
      <div class="label">Duration</div>
      <div class="value">${course.duration || 'N/A'}</div>
    </div>
  </div>

  <div class="card">
    <h2>Instructor</h2>
    <div class="instructor">
      <img src="${course.instructor.avatar}" alt="instructor" />
      <div>
        <div class="name">${course.instructor.name}</div>
        <div class="role">Course Instructor</div>
      </div>
    </div>
  </div>

  <div class="card">
    <h2>Description</h2>
    <p>${course.description}</p>
  </div>

  <div class="card">
    <h2>Course Modules</h2>
    <div class="module"><span class="title">1. Introduction & Setup</span><span class="duration">45 min</span></div>
    <div class="module"><span class="title">2. Core Concepts</span><span class="duration">1h 20min</span></div>
    <div class="module"><span class="title">3. Hands-on Practice</span><span class="duration">2h</span></div>
    <div class="module"><span class="title">4. Advanced Topics</span><span class="duration">1h 45min</span></div>
    <div class="module"><span class="title">5. Final Project</span><span class="duration">3h</span></div>
  </div>

  <script>
    // Listen for messages from React Native
    window.addEventListener('message', function(event) {
      try {
        var data = JSON.parse(event.data);
        if (data.type === 'USER_INFO') {
          var el = document.getElementById('user-info');
          el.textContent = 'Signed in as: ' + data.username + ' (' + data.email + ')';
        }
      } catch(e) {}
    });

    // Also handle React Native specific event
    document.addEventListener('message', function(event) {
      try {
        var data = JSON.parse(event.data);
        if (data.type === 'USER_INFO') {
          var el = document.getElementById('user-info');
          el.textContent = 'Signed in as: ' + data.username + ' (' + data.email + ')';
        }
      } catch(e) {}
    });
  </script>
</body>
</html>`;
}

export default function WebViewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, token } = useAuthContext();
  const webViewRef = useRef<WebView>(null);

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [webViewError, setWebViewError] = useState(false);

  const fetchCourse = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const courseService = ServiceContainer.getInstance().resolve<ICourseService>(
        SERVICE_KEYS.COURSE_SERVICE
      );
      const data = await courseService.fetchCourseById(id);
      setCourse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load course");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const handleWebViewLoad = useCallback(() => {
    if (webViewRef.current && user) {
      webViewRef.current.postMessage(
        JSON.stringify({
          type: "USER_INFO",
          username: user.username,
          email: user.email,
        })
      );
    }
  }, [user]);

  const handleWebViewError = useCallback(() => {
    setWebViewError(true);
  }, []);

  if (loading) return <LoadingView message="Loading content..." />;
  if (error || !course) {
    return <ErrorView message={error || "Content not found"} onRetry={fetchCourse} />;
  }

  if (webViewError) {
    return (
      <>
        <Stack.Screen options={{ title: "Content Error" }} />
        <ErrorView
          message="Failed to load course content"
          onRetry={() => setWebViewError(false)}
        />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: course.title }} />
      <WebView
        ref={webViewRef}
        source={{ html: generateCourseHtml(course) }}
        originWhitelist={["*"]}
        onLoad={handleWebViewLoad}
        onError={handleWebViewError}
        onHttpError={handleWebViewError}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        renderLoading={() => (
          <View className="absolute inset-0 items-center justify-center bg-white">
            <ActivityIndicator size="large" color="#4F46E5" />
          </View>
        )}
        // Pass auth token via custom header for native-to-webview communication
        injectedJavaScriptBeforeContentLoaded={
          token
            ? `window.__AUTH_TOKEN__ = "${token}"; window.__USER__ = ${JSON.stringify(
                user ? { username: user.username, email: user.email } : null
              )};`
            : ""
        }
      />
    </>
  );
}
