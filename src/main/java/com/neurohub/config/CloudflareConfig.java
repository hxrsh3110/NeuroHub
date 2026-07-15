
package com.neurohub.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Configuration
public class CloudflareConfig {
    
    private static class Account {
        private String accountId;
        private String apiToken;
        
        public Account(String accountId, String apiToken) {
            this.accountId = accountId;
            this.apiToken = apiToken;
        }
        
        public String getAccountId() {
            return accountId;
        }
        
        public String getApiToken() {
            return apiToken;
        }
        
        public String getApiBase() {
            return "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/ai/run";
        }
        
        public boolean isValid() {
            return accountId != null && !accountId.isEmpty() && apiToken != null && !apiToken.isEmpty();
        }
    }
    
    private List<Account> accounts = new ArrayList<>();
    private int currentAccountIndex = 0;
    
    @PostConstruct
    public void loadConfig() {
        try {
            ObjectMapper objectMapper = new ObjectMapper();
            ClassPathResource resource = new ClassPathResource("config.json");
            Map<String, Object> config = objectMapper.readValue(resource.getInputStream(), Map.class);
            
            Map<String, Object> cloudflare = (Map<String, Object>) config.get("cloudflare");
            List<Map<String, String>> accountsList = (List<Map<String, String>>) cloudflare.get("accounts");
            
            for (Map<String, String> accountData : accountsList) {
                String accountId = accountData.get("accountId");
                String apiToken = accountData.get("apiToken");
                Account account = new Account(accountId, apiToken);
                if (account.isValid()) {
                    accounts.add(account);
                }
            }
            
            if (accounts.isEmpty()) {
                throw new RuntimeException("No valid Cloudflare accounts found in config.json");
            }
            
        } catch (IOException e) {
            throw new RuntimeException("Failed to load config.json", e);
        }
    }
    
    public String getAccountId() {
        return accounts.get(currentAccountIndex).getAccountId();
    }
    
    public String getApiToken() {
        return accounts.get(currentAccountIndex).getApiToken();
    }
    
    public String getApiBase() {
        return accounts.get(currentAccountIndex).getApiBase();
    }
    
    public synchronized void rotateAccount() {
        if (accounts.size() > 1) {
            currentAccountIndex = (currentAccountIndex + 1) % accounts.size();
        }
    }
    
    public int getTotalAccounts() {
        return accounts.size();
    }
    
    public int getCurrentAccountIndex() {
        return currentAccountIndex;
    }
}
