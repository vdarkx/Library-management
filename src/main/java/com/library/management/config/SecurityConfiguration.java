package com.library.management.config;

import com.library.management.security.JwtAuthenticationFilter;
import com.library.management.security.RestAccessDeniedHandler;
import com.library.management.security.RestAuthEntryPoint;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfiguration {

	private final RestAuthEntryPoint authEntryPoint;
	private final RestAccessDeniedHandler accessDeniedHandler;

	@Bean
	@ConditionalOnProperty(name = "app.security.enabled", havingValue = "true", matchIfMissing = true)
	public SecurityFilterChain securedChain(HttpSecurity http, JwtAuthenticationFilter jwtAuthenticationFilter)
			throws Exception {
		http.csrf(AbstractHttpConfigurer::disable)
				.cors(Customizer.withDefaults())
				.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.exceptionHandling(e -> e.authenticationEntryPoint(authEntryPoint)
						.accessDeniedHandler(accessDeniedHandler))
				.headers(h -> h.frameOptions(HeadersConfigurer.FrameOptionsConfig::disable))
				.authorizeHttpRequests(auth -> auth.requestMatchers("/auth/**")
						.permitAll()
						.requestMatchers("/error")
						.permitAll()
						.requestMatchers("/h2-console/**")
						.permitAll()
						.requestMatchers(HttpMethod.GET, "/books/available")
						.authenticated()
						.requestMatchers(HttpMethod.GET, "/books/search/**")
						.authenticated()
						.requestMatchers(HttpMethod.GET, "/member/me")
						.authenticated()
						.requestMatchers(HttpMethod.GET, "/member/me/issues")
						.hasRole("MEMBER")
						.requestMatchers(HttpMethod.GET, "/books")
						.hasRole("LIBRARIAN")
						.requestMatchers(HttpMethod.POST, "/books")
						.hasRole("LIBRARIAN")
						.requestMatchers(HttpMethod.PUT, "/books/**")
						.hasRole("LIBRARIAN")
						.requestMatchers(HttpMethod.DELETE, "/books/**")
						.hasRole("LIBRARIAN")
						.requestMatchers("/members/**")
						.hasRole("LIBRARIAN")
						.requestMatchers("/issues/**")
						.hasRole("LIBRARIAN")
						.requestMatchers("/admin/**")
						.hasRole("LIBRARIAN")
						.anyRequest()
						.denyAll())
				.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
		return http.build();
	}

	@Bean
	@ConditionalOnProperty(name = "app.security.enabled", havingValue = "false")
	public SecurityFilterChain devOpenChain(HttpSecurity http) throws Exception {
		http.csrf(AbstractHttpConfigurer::disable)
				.cors(Customizer.withDefaults())
				.headers(h -> h.frameOptions(HeadersConfigurer.FrameOptionsConfig::disable))
				.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
		return http.build();
	}

	@Bean
	public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
		return configuration.getAuthenticationManager();
	}
}
