package com.campuslink.backend.common.query;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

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

            filters.forEach((key, value) -> {
                if (!key.contains(".")) return;

                String[] parts = key.split("\\.");
                if (parts.length != 2) return;

                String field = parts[0];
                String operator = parts[1];

                switch (operator) {

                    case "eq" -> predicates.add(cb.equal(root.get(field), value));

                    case "ilike" -> predicates.add(
                            cb.like(cb.lower(root.get(field)), "%" + value.toString().toLowerCase() + "%")
                    );

                    case "gt" -> predicates.add(cb.greaterThan(root.get(field), (Comparable) value));
                    case "gte" -> predicates.add(cb.greaterThanOrEqualTo(root.get(field), (Comparable) value));
                    case "lt" -> predicates.add(cb.lessThan(root.get(field), (Comparable) value));
                    case "lte" -> predicates.add(cb.lessThanOrEqualTo(root.get(field), (Comparable) value));

                    case "bool" -> predicates.add(
                            cb.equal(root.get(field), Boolean.parseBoolean(value.toString()))
                    );

                    default -> {
                        // Unsupported operator - ignore silently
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
}
