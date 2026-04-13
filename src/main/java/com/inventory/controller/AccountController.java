package com.inventory.controller;

import java.security.Principal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.dto.AccountResponse;
import com.inventory.dto.UpdateAccountRequest;
import com.inventory.service.UserService;

@RestController
@RequestMapping("/account")
public class AccountController {

    private final UserService userService;

    public AccountController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public AccountResponse getCurrentAccount(Principal principal) {
        return userService.getCurrentAccount(principal.getName());
    }

    @PatchMapping
    public AccountResponse updateCurrentAccount(Principal principal, @RequestBody UpdateAccountRequest request) {
        return userService.updateCurrentAccount(principal.getName(), request);
    }
}
