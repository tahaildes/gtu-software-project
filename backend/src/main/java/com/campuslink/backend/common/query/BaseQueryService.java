package com.campuslink.backend.common.query;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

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
                FilterToken token = parseFilterKey(rawKey);
                if (token == null) return;

                Path<?> path = resolvePath(root, token.propertyPath());
                if (path == null) return;

                Predicate predicate = buildPredicate(cb, path, token.operator(), rawValue);
                if (predicate != null) {
                    predicates.add(predicate);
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

        String rawField = parts[0];
        String direction = parts.length > 1 ? parts[1] : "asc";

        // support snake_case sort keys too (created_at -> createdAt)
        String field = snakeToCamelPath(rawField);

        return direction.equalsIgnoreCase("desc")
                ? Sort.by(Sort.Direction.DESC, field)
                : Sort.by(Sort.Direction.ASC, field);
    }

    // ====================================================
    // FILTER KEY PARSER
    // ====================================================
    private FilterToken parseFilterKey(String rawKey) {
        if (rawKey == null || !rawKey.contains(".")) return null;

        String[] parts = rawKey.split("\\.");
        if (parts.length != 2) return null;

        String rawField = parts[0];
        String operator = parts[1];

        String propertyPath = snakeToCamelPath(rawField);
        return new FilterToken(propertyPath, operator);
    }

    // ====================================================
    // PATH RESOLVER
    // ====================================================
    private Path<?> resolvePath(Root<T> root, String propertyPath) {
        try {
            return buildPath(root, propertyPath);
        } catch (IllegalArgumentException ex) {
            return null; // unknown field => ignore filter
        }
    }

    // ====================================================
    // PREDICATE FACTORY
    // ====================================================
    private Predicate buildPredicate(CriteriaBuilder cb, Path<?> path, String operator, Object rawValue) {

        // eq / gt / gte / lt / lte => needs typed value
        // bool / ilike have special handling
        return switch (operator) {

            case "eq" -> buildEqPredicate(cb, path, rawValue);

            case "ilike" -> buildIlikePredicate(cb, path, rawValue);

            case "bool" -> buildBoolPredicate(cb, path, rawValue);

            case "gt" -> buildComparisonPredicate(cb, path, rawValue, ComparisonOp.GT);

            case "gte" -> buildComparisonPredicate(cb, path, rawValue, ComparisonOp.GTE);

            case "lt" -> buildComparisonPredicate(cb, path, rawValue, ComparisonOp.LT);

            case "lte" -> buildComparisonPredicate(cb, path, rawValue, ComparisonOp.LTE);

            default -> null; // unsupported operator
        };
    }

    private Predicate buildEqPredicate(CriteriaBuilder cb, Path<?> path, Object rawValue) {
        Object value;
        try {
            value = convertToTargetType(rawValue, path.getJavaType());
        } catch (IllegalArgumentException ex) {
            return null;
        }

        if (value == null) {
            return cb.isNull(path);
        }
        return cb.equal(path, value);
    }

    private Predicate buildIlikePredicate(CriteriaBuilder cb, Path<?> path, Object rawValue) {
        if (rawValue == null) return null;

        String search = rawValue.toString().toLowerCase();
        return cb.like(cb.lower(path.as(String.class)), "%" + search + "%");
    }

    private Predicate buildBoolPredicate(CriteriaBuilder cb, Path<?> path, Object rawValue) {
        if (rawValue == null) return null;

        Boolean boolVal = Boolean.parseBoolean(String.valueOf(rawValue));
        return cb.equal(path.as(Boolean.class), boolVal);
    }

    private Predicate buildComparisonPredicate(CriteriaBuilder cb, Path<?> path, Object rawValue, ComparisonOp op) {
        Object value;
        try {
            value = convertToTargetType(rawValue, path.getJavaType());
        } catch (IllegalArgumentException ex) {
            return null;
        }

        if (value == null) return null;

        return switch (op) {
            case GT -> buildGreaterThanPredicate(cb, path, value);
            case GTE -> buildGreaterThanOrEqualPredicate(cb, path, value);
            case LT -> buildLessThanPredicate(cb, path, value);
            case LTE -> buildLessThanOrEqualPredicate(cb, path, value);
        };
    }

    private enum ComparisonOp {GT, GTE, LT, LTE}

    // ====================================================
    // TYPE CONVERSION (refactored)
    // ====================================================

    private static final Map<Class<?>, Function<String, ?>> SIMPLE_CONVERTERS = createConverters();

    private static Map<Class<?>, Function<String, ?>> createConverters() {
        Map<Class<?>, Function<String, ?>> map = new HashMap<>();

        // Boolean
        map.put(Boolean.class, Boolean::parseBoolean);
        map.put(boolean.class, Boolean::parseBoolean);

        // Numbers (method refs without ambiguity)
        map.put(BigDecimal.class, BigDecimal::new);

        map.put(Integer.class, Integer::valueOf);
        map.put(int.class, Integer::parseInt);   // primitive için int döndürmek istersen

        map.put(Long.class, Long::valueOf);
        map.put(long.class, Long::parseLong);

        map.put(Double.class, Double::valueOf);
        map.put(double.class, Double::parseDouble);

        map.put(Float.class, Float::valueOf);
        map.put(float.class, Float::parseFloat);

        // Dates
        map.put(LocalDate.class, LocalDate::parse);
        map.put(LocalDateTime.class, LocalDateTime::parse);

        // String
        map.put(String.class, java.util.function.Function.identity());


        return map;
    }

    private Object convertToTargetType(Object rawValue, Class<?> targetType) {
        if (rawValue == null) return null;

        // already correct type
        if (targetType.isInstance(rawValue)) return rawValue;

        String s = rawValue.toString();

        // enum
        if (targetType.isEnum()) {
            return parseEnumValue(s, targetType);
        }

        // common/simple converters
        Function<String, ?> converter = SIMPLE_CONVERTERS.get(targetType);
        if (converter != null) {
            try {
                return converter.apply(s);
            } catch (RuntimeException ex) {
                throw new IllegalArgumentException("Invalid value: " + s + " for " + targetType.getSimpleName());
            }
        }

        // fallback
        return rawValue;
    }

    private Object parseEnumValue(String s, Class<?> targetType) {
        @SuppressWarnings({"rawtypes", "unchecked"})
        Class<? extends Enum> enumType = (Class<? extends Enum>) targetType;

        try {
            return Enum.valueOf(enumType, s.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid enum value: " + s + " for " + targetType.getSimpleName());
        }
    }

    // ====================================================
    // PREDICATE BUILDERS FOR COMPARISONS
    // ====================================================
    private Predicate buildGreaterThanPredicate(CriteriaBuilder cb, Path<?> path, Object value) {
        if (value == null) return null;

        Class<?> jt = path.getJavaType();

        if (jt.equals(BigDecimal.class)) {
            return cb.greaterThan(path.as(BigDecimal.class), (BigDecimal) value);
        }
        if (jt.equals(Integer.class) || jt.equals(int.class)) {
            return cb.greaterThan(path.as(Integer.class), (Integer) value);
        }
        if (jt.equals(Long.class) || jt.equals(long.class)) {
            return cb.greaterThan(path.as(Long.class), (Long) value);
        }
        if (jt.equals(Double.class) || jt.equals(double.class)) {
            return cb.greaterThan(path.as(Double.class), (Double) value);
        }
        if (jt.equals(Float.class) || jt.equals(float.class)) {
            return cb.greaterThan(path.as(Float.class), (Float) value);
        }
        if (jt.equals(LocalDate.class)) {
            return cb.greaterThan(path.as(LocalDate.class), (LocalDate) value);
        }
        if (jt.equals(LocalDateTime.class)) {
            return cb.greaterThan(path.as(LocalDateTime.class), (LocalDateTime) value);
        }

        if (value instanceof Comparable && Comparable.class.isAssignableFrom(jt)) {
            @SuppressWarnings("unchecked")
            Class<? extends Comparable> ctype = (Class<? extends Comparable>) jt;
            @SuppressWarnings("unchecked")
            Comparable<Object> cv = (Comparable<Object>) value;
            return cb.greaterThan(path.as(ctype), cv);
        }

        return null;
    }

    private Predicate buildGreaterThanOrEqualPredicate(CriteriaBuilder cb, Path<?> path, Object value) {
        if (value == null) return null;

        Class<?> jt = path.getJavaType();

        if (jt.equals(BigDecimal.class)) {
            return cb.greaterThanOrEqualTo(path.as(BigDecimal.class), (BigDecimal) value);
        }
        if (jt.equals(Integer.class) || jt.equals(int.class)) {
            return cb.greaterThanOrEqualTo(path.as(Integer.class), (Integer) value);
        }
        if (jt.equals(Long.class) || jt.equals(long.class)) {
            return cb.greaterThanOrEqualTo(path.as(Long.class), (Long) value);
        }
        if (jt.equals(Double.class) || jt.equals(double.class)) {
            return cb.greaterThanOrEqualTo(path.as(Double.class), (Double) value);
        }
        if (jt.equals(Float.class) || jt.equals(float.class)) {
            return cb.greaterThanOrEqualTo(path.as(Float.class), (Float) value);
        }
        if (jt.equals(LocalDate.class)) {
            return cb.greaterThanOrEqualTo(path.as(LocalDate.class), (LocalDate) value);
        }
        if (jt.equals(LocalDateTime.class)) {
            return cb.greaterThanOrEqualTo(path.as(LocalDateTime.class), (LocalDateTime) value);
        }

        if (value instanceof Comparable && Comparable.class.isAssignableFrom(jt)) {
            @SuppressWarnings("unchecked")
            Class<? extends Comparable> ctype = (Class<? extends Comparable>) jt;
            @SuppressWarnings("unchecked")
            Comparable<Object> cv = (Comparable<Object>) value;
            return cb.greaterThanOrEqualTo(path.as(ctype), cv);
        }

        return null;
    }

    private Predicate buildLessThanPredicate(CriteriaBuilder cb, Path<?> path, Object value) {
        if (value == null) return null;

        Class<?> jt = path.getJavaType();

        if (jt.equals(BigDecimal.class)) {
            return cb.lessThan(path.as(BigDecimal.class), (BigDecimal) value);
        }
        if (jt.equals(Integer.class) || jt.equals(int.class)) {
            return cb.lessThan(path.as(Integer.class), (Integer) value);
        }
        if (jt.equals(Long.class) || jt.equals(long.class)) {
            return cb.lessThan(path.as(Long.class), (Long) value);
        }
        if (jt.equals(Double.class) || jt.equals(double.class)) {
            return cb.lessThan(path.as(Double.class), (Double) value);
        }
        if (jt.equals(Float.class) || jt.equals(float.class)) {
            return cb.lessThan(path.as(Float.class), (Float) value);
        }
        if (jt.equals(LocalDate.class)) {
            return cb.lessThan(path.as(LocalDate.class), (LocalDate) value);
        }
        if (jt.equals(LocalDateTime.class)) {
            return cb.lessThan(path.as(LocalDateTime.class), (LocalDateTime) value);
        }

        if (value instanceof Comparable && Comparable.class.isAssignableFrom(jt)) {
            @SuppressWarnings("unchecked")
            Class<? extends Comparable> ctype = (Class<? extends Comparable>) jt;
            @SuppressWarnings("unchecked")
            Comparable<Object> cv = (Comparable<Object>) value;
            return cb.lessThan(path.as(ctype), cv);
        }

        return null;
    }

    private Predicate buildLessThanOrEqualPredicate(CriteriaBuilder cb, Path<?> path, Object value) {
        if (value == null) return null;

        Class<?> jt = path.getJavaType();

        if (jt.equals(BigDecimal.class)) {
            return cb.lessThanOrEqualTo(path.as(BigDecimal.class), (BigDecimal) value);
        }
        if (jt.equals(Integer.class) || jt.equals(int.class)) {
            return cb.lessThanOrEqualTo(path.as(Integer.class), (Integer) value);
        }
        if (jt.equals(Long.class) || jt.equals(long.class)) {
            return cb.lessThanOrEqualTo(path.as(Long.class), (Long) value);
        }
        if (jt.equals(Double.class) || jt.equals(double.class)) {
            return cb.lessThanOrEqualTo(path.as(Double.class), (Double) value);
        }
        if (jt.equals(Float.class) || jt.equals(float.class)) {
            return cb.lessThanOrEqualTo(path.as(Float.class), (Float) value);
        }
        if (jt.equals(LocalDate.class)) {
            return cb.lessThanOrEqualTo(path.as(LocalDate.class), (LocalDate) value);
        }
        if (jt.equals(LocalDateTime.class)) {
            return cb.lessThanOrEqualTo(path.as(LocalDateTime.class), (LocalDateTime) value);
        }

        if (value instanceof Comparable && Comparable.class.isAssignableFrom(jt)) {
            @SuppressWarnings("unchecked")
            Class<? extends Comparable> ctype = (Class<? extends Comparable>) jt;
            @SuppressWarnings("unchecked")
            Comparable<Object> cv = (Comparable<Object>) value;
            return cb.lessThanOrEqualTo(path.as(ctype), cv);
        }

        return null;
    }

    // ====================================================
    // Helper: convert snake_case -> camelCase for each path segment
    // e.g. "is_free" -> "isFree", "category.id" stays "category.id"
    // ====================================================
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

    // ====================================================
    // Helper: build nested Path from root using dot notation
    // e.g. "category.id" => root.get("category").get("id")
    // ====================================================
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

    // ====================================================
    // Small record to keep filter key parts clean
    // ====================================================
    private record FilterToken(String propertyPath, String operator) {
    }
}
