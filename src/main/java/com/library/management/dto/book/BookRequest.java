package com.library.management.dto.book;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookRequest {

	@NotBlank(message = "Title is required")
	@Size(max = 255)
	private String title;

	@NotBlank(message = "Author is required")
	@Size(max = 255)
	private String author;
}
