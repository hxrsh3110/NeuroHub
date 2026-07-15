package com.neurohub.controller;

import com.neurohub.service.BackendAIService;
import com.neurohub.dto.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Controller
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AIController {

    @Autowired
    private BackendAIService backendAIService;

    @GetMapping("/")
    public String index() {
        return "forward:/index.html";
    }

    @GetMapping("/models")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> getModels() {
        return ResponseEntity.ok(backendAIService.getModels());
    }

    @PostMapping("/text-generation")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> textGeneration(@RequestBody TextGenerationRequest request) {
        return backendAIService.processTextGeneration(request);
    }

    @PostMapping("/summarization")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> summarization(@RequestBody TextRequest request) {
        return backendAIService.processSummarization(request);
    }

    @PostMapping("/text-classification")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> textClassification(@RequestBody TextRequest request) {
        return backendAIService.processTextClassification(request);
    }

    @PostMapping("/text-embeddings")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> textEmbeddings(@RequestBody TextRequest request) {
        return backendAIService.processTextEmbeddings(request);
    }

    @PostMapping("/translation")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> translation(@RequestBody TranslationRequest request) {
        return backendAIService.processTranslation(request);
    }

    @PostMapping("/text-to-image")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> textToImage(@RequestBody ImagePromptRequest request) {
        return backendAIService.processTextToImage(request);
    }

    @PostMapping("/image-to-image")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> imageToImage(@RequestBody ImageTransformRequest request) {
        return backendAIService.processImageToImage(request);
    }

    @PostMapping("/image-to-text")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> imageToText(@RequestBody ImagePromptRequest request) {
        return backendAIService.processImageToText(request);
    }

    @PostMapping("/image-classification")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> imageClassification(@RequestBody ImageRequest request) {
        return backendAIService.processImageClassification(request);
    }

    @PostMapping("/object-detection")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> objectDetection(@RequestBody ImageRequest request) {
        return backendAIService.processObjectDetection(request);
    }

    @PostMapping("/text-to-speech")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> textToSpeech(@RequestBody TextToSpeechRequest request) {
        return backendAIService.processTextToSpeech(request);
    }

    @PostMapping("/automatic-speech-recognition")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> automaticSpeechRecognition(@RequestBody AudioRequest request) {
        return backendAIService.processAutomaticSpeechRecognition(request);
    }

    @PostMapping("/all-in-one")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> allInOne(@RequestBody com.neurohub.dto.AllInOneRequest request) {
        return backendAIService.processAllInOne(request);
    }
}