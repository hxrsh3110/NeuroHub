package com.neurohub.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.neurohub.dto.*;
import org.apache.hc.client5.http.classic.methods.HttpPost;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.CloseableHttpResponse;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.core5.http.ContentType;
import org.apache.hc.core5.http.io.entity.StringEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import com.neurohub.config.CloudflareConfig;

import java.util.*;

@Service
public class BackendAIService {

    @Autowired
    private CloudflareConfig cloudflareConfig;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final CloseableHttpClient httpClient = HttpClients.createDefault();

    private static final Map<String, List<String>> MODELS = new HashMap<String, List<String>>() {{
        put("text-generation", Arrays.asList(
            "@cf/meta/llama-3.1-8b-instruct-fast",
            "@cf/meta/llama-4-scout-17b-16e-instruct",
            "@cf/openai/gpt-oss-120b",
            "@cf/openai/gpt-oss-20b",
            "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
        ));
        put("summarization", Arrays.asList("@cf/facebook/bart-large-cnn"));
        put("text-classification", Arrays.asList(
            "@cf/baai/bge-reranker-base",
            "@cf/huggingface/distilbert-sst-2-int8"
        ));
        put("text-embeddings", Arrays.asList(
            "@cf/baai/bge-m3",
            "@cf/baai/bge-large-en-v1.5",
            "@cf/baai/bge-small-en-v1.5",
            "@cf/baai/bge-base-en-v1.5"
        ));
        put("translation", Arrays.asList("@cf/meta/m2m100-1.2b"));
        put("text-to-image", Arrays.asList(
            "@cf/leonardo/lucid-origin",
            "@cf/leonardo/phoenix-1.0"
        ));
        put("image-to-image", Arrays.asList(
            "@cf/runwayml/stable-diffusion-v1-5-img2img",
            "@cf/runwayml/stable-diffusion-v1-5-inpainting"
        ));
        put("image-to-text", Arrays.asList(
            "@cf/llava-hf/llava-1.5-7b-hf",
            "@cf/unum/uform-gen2-qwen-500m"
        ));
        put("image-classification", Arrays.asList("@cf/microsoft/resnet-50"));
        put("object-detection", Arrays.asList("@cf/facebook/detr-resnet-50"));
        put("text-to-speech", Arrays.asList("@cf/myshell-ai/melotts"));
        put("automatic-speech-recognition", Arrays.asList(
            "@cf/openai/whisper-large-v3-turbo",
            "@cf/openai/whisper-tiny-en",
            "@cf/openai/whisper"
        ));
    }};

    public Map<String, Object> getModels() {
        return new HashMap<>(MODELS);
    }

    public ResponseEntity<Map<String, Object>> processTextGeneration(TextGenerationRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("messages", request.getMessages());
            payload.put("max_tokens", 512);
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processSummarization(TextRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("input_text", request.getText());
            payload.put("max_length", 1024);
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processTextClassification(TextRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            
            // Check if it's a reranker model or classification model
            if (request.getModel().contains("bge-reranker")) {
                payload.put("query", request.getText());
                payload.put("documents", new String[]{"trending content", "popular topics", "viral videos", "content analysis"});
            } else {
                // For distilbert and other classification models
                payload.put("text", request.getText());
            }
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processTextEmbeddings(TextRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("text", Arrays.asList(request.getText()));
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processTranslation(TranslationRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("text", request.getText());
            payload.put("source_lang", request.getSourceLang());
            payload.put("target_lang", request.getTargetLang());
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processTextToImage(ImagePromptRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("prompt", request.getPrompt());
            
            // Add optional parameters for Leonardo models
            if (request.getGuidance() != null) {
                payload.put("guidance", request.getGuidance());
            }
            
            if (request.getSeed() != null) {
                payload.put("seed", request.getSeed());
            }
            
            if (request.getHeight() != null) {
                payload.put("height", request.getHeight());
            }
            
            if (request.getWidth() != null) {
                payload.put("width", request.getWidth());
            }
            
            if (request.getNum_steps() != null) {
                payload.put("num_steps", request.getNum_steps());
            }
            
            if (request.getSteps() != null) {
                payload.put("steps", request.getSteps());
            }
            
            if (request.getNegative_prompt() != null && !request.getNegative_prompt().isEmpty()) {
                payload.put("negative_prompt", request.getNegative_prompt());
            }
            
            ResponseEntity<Map<String, Object>> response = makeBackendAIRequest(request.getModel(), payload);
            
            // Handle different output schemas based on model
            if (response.getBody() != null && request.getModel().contains("lucid-origin")) {
                // Lucid-origin returns { "image": "base64string" }
                if (response.getBody().containsKey("image")) {
                    return response; // Already in correct format
                } else if (response.getBody().containsKey("result") && 
                          ((Map<String, Object>) response.getBody().get("result")).containsKey("image")) {
                    // Extract image from nested result
                    Map<String, Object> result = (Map<String, Object>) response.getBody().get("result");
                    Map<String, Object> simplifiedResponse = new HashMap<>();
                    simplifiedResponse.put("image", result.get("image"));
                    return ResponseEntity.ok(simplifiedResponse);
                }
            } else if (response.getBody() != null && request.getModel().contains("phoenix")) {
                // Phoenix returns binary data or nested result
                if (response.getBody().containsKey("result")) {
                    Object result = response.getBody().get("result");
                    if (result instanceof String) {
                        // Direct binary string
                        Map<String, Object> simplifiedResponse = new HashMap<>();
                        simplifiedResponse.put("image", result);
                        return ResponseEntity.ok(simplifiedResponse);
                    } else if (result instanceof Map && ((Map<String, Object>) result).containsKey("image")) {
                        // Nested image result
                        Map<String, Object> resultMap = (Map<String, Object>) result;
                        Map<String, Object> simplifiedResponse = new HashMap<>();
                        simplifiedResponse.put("image", resultMap.get("image"));
                        return ResponseEntity.ok(simplifiedResponse);
                    }
                }
            }
            
            return response;
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processImageToImage(ImageTransformRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("prompt", request.getPrompt());
            
            // Add optional parameters with defaults
            if (request.getNegativePrompt() != null && !request.getNegativePrompt().isEmpty()) {
                payload.put("negative_prompt", request.getNegativePrompt());
            }
            
            if (request.getHeight() != null && request.getHeight() >= 256 && request.getHeight() <= 2048) {
                payload.put("height", request.getHeight());
            }
            
            if (request.getWidth() != null && request.getWidth() >= 256 && request.getWidth() <= 2048) {
                payload.put("width", request.getWidth());
            }
            
            if (request.getNumSteps() != null && request.getNumSteps() <= 20) {
                payload.put("num_steps", request.getNumSteps());
            } else {
                payload.put("num_steps", 20); // Default value
            }
            
            if (request.getStrength() != null && request.getStrength() >= 0 && request.getStrength() <= 1) {
                payload.put("strength", request.getStrength());
            } else {
                payload.put("strength", 1.0); // Default value
            }
            
            if (request.getGuidance() != null) {
                payload.put("guidance", request.getGuidance());
            } else {
                payload.put("guidance", 7.5); // Default value
            }
            
            if (request.getSeed() != null) {
                payload.put("seed", request.getSeed());
            }
            
            // Convert base64 to byte array for image models
            if (request.getImage() != null && !request.getImage().isEmpty()) {
                byte[] imageBytes = Base64.getDecoder().decode(request.getImage());
                int[] imageArray = new int[imageBytes.length];
                for (int i = 0; i < imageBytes.length; i++) {
                    imageArray[i] = imageBytes[i] & 0xFF;
                }
                payload.put("image", imageArray);
            }
            
            // Convert base64 to byte array for mask if provided
            if (request.getMask() != null && !request.getMask().isEmpty()) {
                byte[] maskBytes = Base64.getDecoder().decode(request.getMask());
                int[] maskArray = new int[maskBytes.length];
                for (int i = 0; i < maskBytes.length; i++) {
                    maskArray[i] = maskBytes[i] & 0xFF;
                }
                payload.put("mask", maskArray);
            }
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processImageToText(ImagePromptRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            if (request.getPrompt() != null && !request.getPrompt().isEmpty()) {
                payload.put("prompt", request.getPrompt());
            }
            
            // Convert base64 to byte array for image models
            byte[] imageBytes = Base64.getDecoder().decode(request.getImage());
            int[] imageArray = new int[imageBytes.length];
            for (int i = 0; i < imageBytes.length; i++) {
                imageArray[i] = imageBytes[i] & 0xFF;
            }
            payload.put("image", imageArray);
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processImageClassification(ImageRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            
            // Convert base64 to byte array for image models
            byte[] imageBytes = Base64.getDecoder().decode(request.getImage());
            int[] imageArray = new int[imageBytes.length];
            for (int i = 0; i < imageBytes.length; i++) {
                imageArray[i] = imageBytes[i] & 0xFF;
            }
            payload.put("image", imageArray);
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processObjectDetection(ImageRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            
            // Convert base64 to byte array for image models
            byte[] imageBytes = Base64.getDecoder().decode(request.getImage());
            int[] imageArray = new int[imageBytes.length];
            for (int i = 0; i < imageBytes.length; i++) {
                imageArray[i] = imageBytes[i] & 0xFF;
            }
            payload.put("image", imageArray);
            
            return makeBackendAIRequest(request.getModel(), payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processTextToSpeech(TextToSpeechRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("prompt", request.getText());
            payload.put("lang", request.getLanguage());
            
            ResponseEntity<Map<String, Object>> response = makeBackendAIRequest(request.getModel(), payload);
            
            // Extract audio from nested result structure
            if (response.getBody() != null && response.getBody().containsKey("result")) {
                Map<String, Object> result = (Map<String, Object>) response.getBody().get("result");
                if (result != null && result.containsKey("audio")) {
                    Map<String, Object> simplifiedResponse = new HashMap<>();
                    simplifiedResponse.put("audio", result.get("audio"));
                    return ResponseEntity.ok(simplifiedResponse);
                }
            }
            
            return response;
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processAutomaticSpeechRecognition(AudioRequest request) {
        try {
            Map<String, Object> payload = new HashMap<>();
            
            // Convert base64 to byte array for audio models
            byte[] audioBytes = Base64.getDecoder().decode(request.getAudio());
            payload.put("audio", audioBytes);
            
            ResponseEntity<Map<String, Object>> response = makeBackendAIRequest(request.getModel(), payload);
            
            // Extract only the text from the response
            if (response.getBody() != null && response.getBody().containsKey("result")) {
                Map<String, Object> result = (Map<String, Object>) response.getBody().get("result");
                if (result != null && result.containsKey("text")) {
                    Map<String, Object> simplifiedResponse = new HashMap<>();
                    simplifiedResponse.put("text", result.get("text"));
                    return ResponseEntity.ok(simplifiedResponse);
                }
            }
            
            return response;
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> processAllInOne(com.neurohub.dto.AllInOneRequest request) {
        try {
            Map<String, Object> allResults = new HashMap<>();
            String videoTopic = request.getVideoTopic();
            
            allResults.put("title", generateVideoTitle(videoTopic, request.getTextModel()));
            allResults.put("hashtags", generateVideoHashtags(videoTopic, request.getTextModel()));
            allResults.put("description", generateVideoDescription(videoTopic, request.getTextModel()));
            allResults.put("thumbnail", generateVideoThumbnail(videoTopic, request.getImageModel()));
            
            return ResponseEntity.ok(allResults);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    private Map<String, Object> generateVideoTitle(String videoTopic, String model) {
        try {
            List<Map<String, String>> messages = Arrays.asList(
                Map.of("role", "system", "content", "You are a professional video title creator. Generate 5 catchy, engaging video titles that will attract viewers."),
                Map.of("role", "user", "content", "Generate 5 catchy video titles for: " + videoTopic)
            );
            
            Map<String, Object> payload = new HashMap<>();
            payload.put("messages", messages);
            payload.put("max_tokens", 512);
            
            ResponseEntity<Map<String, Object>> response = makeBackendAIRequest(model, payload);
            return response.getBody() != null ? response.getBody() : Map.of("error", "No response");
        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }

    private Map<String, Object> generateVideoHashtags(String videoTopic, String model) {
        try {
            List<Map<String, String>> messages = Arrays.asList(
                Map.of("role", "system", "content", "You are a social media hashtag expert. Generate relevant hashtags for YouTube and social media."),
                Map.of("role", "user", "content", "Generate 20 relevant hashtags for a video about: " + videoTopic)
            );
            
            Map<String, Object> payload = new HashMap<>();
            payload.put("messages", messages);
            payload.put("max_tokens", 512);
            
            ResponseEntity<Map<String, Object>> response = makeBackendAIRequest(model, payload);
            return response.getBody() != null ? response.getBody() : Map.of("error", "No response");
        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }

    private Map<String, Object> generateVideoDescription(String videoTopic, String model) {
        try {
            List<Map<String, String>> messages = Arrays.asList(
                Map.of("role", "system", "content", "You are a professional video description writer. Create engaging, SEO-friendly video descriptions."),
                Map.of("role", "user", "content", "Write a compelling video description for: " + videoTopic + ". Include a call-to-action to subscribe and like.")
            );
            
            Map<String, Object> payload = new HashMap<>();
            payload.put("messages", messages);
            payload.put("max_tokens", 512);
            
            ResponseEntity<Map<String, Object>> response = makeBackendAIRequest(model, payload);
            return response.getBody() != null ? response.getBody() : Map.of("error", "No response");
        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }

    private Map<String, Object> generateVideoThumbnail(String videoTopic, String model) {
        try {
            String prompt = "Professional YouTube thumbnail for video about: " + videoTopic + ". Eye-catching, vibrant, high-quality, 16:9 aspect ratio";
            
            Map<String, Object> payload = new HashMap<>();
            payload.put("prompt", prompt);
            payload.put("width", 1920);
            payload.put("height", 1080);
            
            ResponseEntity<Map<String, Object>> response = makeBackendAIRequest(model, payload);
            
            if (response.getBody() != null && model.contains("lucid-origin")) {
                if (response.getBody().containsKey("image")) {
                    return response.getBody();
                } else if (response.getBody().containsKey("result") && 
                          ((Map<String, Object>) response.getBody().get("result")).containsKey("image")) {
                    Map<String, Object> result = (Map<String, Object>) response.getBody().get("result");
                    Map<String, Object> simplifiedResponse = new HashMap<>();
                    simplifiedResponse.put("image", result.get("image"));
                    return simplifiedResponse;
                }
            } else if (response.getBody() != null && model.contains("phoenix")) {
                if (response.getBody().containsKey("result")) {
                    Object result = response.getBody().get("result");
                    if (result instanceof String) {
                        Map<String, Object> simplifiedResponse = new HashMap<>();
                        simplifiedResponse.put("image", result);
                        return simplifiedResponse;
                    } else if (result instanceof Map && ((Map<String, Object>) result).containsKey("image")) {
                        Map<String, Object> resultMap = (Map<String, Object>) result;
                        Map<String, Object> simplifiedResponse = new HashMap<>();
                        simplifiedResponse.put("image", resultMap.get("image"));
                        return simplifiedResponse;
                    }
                }
            }
            
            return response.getBody() != null ? response.getBody() : Map.of("error", "No response");
        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }

    private ResponseEntity<Map<String, Object>> makeBackendAIRequest(String model, Map<String, Object> payload) {
        int maxRetries = cloudflareConfig.getTotalAccounts();
        int attempts = 0;
        
        while (attempts < maxRetries) {
            try {
                String url = cloudflareConfig.getApiBase() + "/" + model;
                
                HttpPost httpPost = new HttpPost(url);
                httpPost.setHeader("Authorization", "Bearer " + cloudflareConfig.getApiToken());
                httpPost.setHeader("Content-Type", "application/json");
                
                String jsonPayload = objectMapper.writeValueAsString(payload);
                httpPost.setEntity(new StringEntity(jsonPayload, ContentType.APPLICATION_JSON));
                
                try (CloseableHttpResponse response = httpClient.execute(httpPost)) {
                    int statusCode = response.getCode();
                    String responseBody = new String(response.getEntity().getContent().readAllBytes());
                    
                    if (statusCode == 429) {
                        attempts++;
                        if (attempts < maxRetries) {
                            cloudflareConfig.rotateAccount();
                            continue;
                        } else {
                            return ResponseEntity.status(429).body(Map.of("error", "Rate limit exceeded on all accounts", "details", responseBody));
                        }
                    }
                    
                    Map<String, Object> result = objectMapper.readValue(responseBody, Map.class);
                    return ResponseEntity.ok(result);
                }
            } catch (Exception e) {
                return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
            }
        }
        
        return ResponseEntity.badRequest().body(Map.of("error", "Request failed after " + maxRetries + " attempts"));
    }
}