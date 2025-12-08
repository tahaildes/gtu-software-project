package com.campuslink.backend.common.query;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;

public abstract class BaseQueryService<T> {

    protected abstract Page<T> execute(Specification<T> spec, Pageable pageable);

    public Page<T> search(Map<String, Object> filters) {
        Specification<T> spec = buildSpecification(filters);
        Pageable pageable = buildPageable(filters);
        return execute(spec, pageable);
    }

    // ====================================================
    // SPECIFICATION BUILDER
    // ====================================================
    protected Specification<T> buildSpecification(Map<String, Object> filters) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            filters.forEach((rawKey, rawValue) -> {
                // We expect keys like "field.op" (e.g. "price.gte", "title.ilike", "isFree.bool")
                if (!rawKey.contains(".")) {
                    return;
                }

                String[] parts = rawKey.split("\\.");
                if (parts.length != 2) {
                    return;
                }

                // normalize property path (support snake_case -> camelCase and nested paths)
                String rawField = parts[0];           // may be "is_free" or "category.id"
                String operator = parts[1];           // e.g. "eq", "ilike", "bool", "gte" ...

                // convert property path segments from snake_case to camelCase
                String propertyPath = snakeToCamelPath(rawField);

                // build JPA Path for nested properties
                Path<?> path;
                try {
                    path = buildPath(root, propertyPath);
                } catch (IllegalArgumentException ex) {
                    // if path cannot be resolved, skip this filter
                    return;
                }

                // convert incoming rawValue to appropriate Java type for the path (enum conversion)
                Object value = rawValue;
                if (rawValue != null) {
                    Class<?> javaType = path.getJavaType();
                    if (javaType.isEnum() && rawValue instanceof String) {
                        try {
                            @SuppressWarnings({"unchecked", "rawtypes"})
                            Enum enumValue = Enum.valueOf((Class<? extends Enum>) javaType, rawValue.toString().toUpperCase());
                            value = enumValue;
                        } catch (IllegalArgumentException ex) {
                            // invalid enum value - skip adding predicate
                            return;
                        }
                    }
                }

                // Build predicates by operator
                switch (operator) {
                    case "eq" -> {
                        if (value == null) {
                            predicates.add(cb.isNull(path));
                        } else {
                            predicates.add(cb.equal(path, value));
                        }
                    }
                    case "ilike" -> {
                        // ensure path is treated as String
                        predicates.add(cb.like(cb.lower(path.as(String.class)), "%" + rawValue.toString().toLowerCase() + "%"));
                    }
                    case "gt" -> {
                        //noinspection unchecked
                        predicates.add(cb.greaterThan(path.as(Comparable.class), (Comparable) value));
                    }
                    case "gte" -> {
                        //noinspection unchecked
                        predicates.add(cb.greaterThanOrEqualTo(path.as(Comparable.class), (Comparable) value));
                    }
                    case "lt" -> {
                        //noinspection unchecked
                        predicates.add(cb.lessThan(path.as(Comparable.class), (Comparable) value));
                    }
                    case "lte" -> {
                        //noinspection unchecked
                        predicates.add(cb.lessThanOrEqualTo(path.as(Comparable.class), (Comparable) value));
                    }
                    case "bool" -> {
                        // parse boolean safely
                        Boolean boolVal = Boolean.parseBoolean(String.valueOf(rawValue));
                        predicates.add(cb.equal(path.as(Boolean.class), boolVal));
                    }
                    default -> {
                        // unsupported operator - ignore
                    }
                }
            });

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    // ====================================================
    // PAGEABLE BUILDER (Pagination + Sort)
    // ====================================================
    protected Pageable buildPageable(Map<String, Object> filters) {

        int pageNo = filters.containsKey("pageNo")
                ? Integer.parseInt(filters.get("pageNo").toString())
                : 0;

        int pageSize = filters.containsKey("pageSize")
                ? Integer.parseInt(filters.get("pageSize").toString())
                : 10;

        Sort sort = buildSort(filters);

        return PageRequest.of(pageNo, pageSize, sort);
    }

    // ====================================================
    // SORT BUILDER
    // ====================================================
    protected Sort buildSort(Map<String, Object> filters) {

        if (!filters.containsKey("sort")) {
            return Sort.by(Sort.Direction.ASC, "id");
        }

        String value = filters.get("sort").toString();
        String[] parts = value.split(",");

        String field = parts[0];
        String direction = parts.length > 1 ? parts[1] : "asc";

        return direction.equalsIgnoreCase("desc")
                ? Sort.by(Sort.Direction.DESC, field)
                : Sort.by(Sort.Direction.ASC, field);
    }

    // -------------------------
    // Helper: convert snake_case -> camelCase for each path segment
    // e.g. "is_free" -> "isFree", "category_id.name" -> "categoryId.name"
    // -------------------------
    private String snakeToCamelPath(String path) {
        if (path == null || path.isEmpty()) {
            return path;
        }
        String[] segments = path.split("\\.");
        for (int i = 0; i < segments.length; i++) {
            segments[i] = snakeToCamel(segments[i]);
        }
        return String.join(".", segments);
    }

    private String snakeToCamel(String s) {
        if (s == null || s.isEmpty()) {
            return s;
        }
        StringBuilder sb = new StringBuilder();
        boolean upper = false;
        for (char c : s.toCharArray()) {
            if (c == '_' || c == '-') {
                upper = true;
            } else {
                if (upper) {
                    sb.append(Character.toUpperCase(c));
                    upper = false;
                } else {
                    sb.append(c);
                }
            }
        }
        return sb.toString();
    }

    // -------------------------
    // Helper: build nested Path from root using dot notation
    // e.g. "category.id" => root.get("category").get("id")
    // -------------------------
    private Path<?> buildPath(Root<T> root, String propertyPath) {
        Path<?> path = root;
        String[] segments = propertyPath.split("\\.");
        for (String seg : segments) {
            if (seg == null || seg.isEmpty()) {
                throw new IllegalArgumentException("Invalid path segment: '" + seg + "' in propertyPath: " + propertyPath);
            }
            path = path.get(seg);
        }
        return path;
    }
}
