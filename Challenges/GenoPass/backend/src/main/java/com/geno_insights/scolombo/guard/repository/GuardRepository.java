package com.geno_insights.scolombo.guard.repository;

import com.geno_insights.scolombo.guard.model.entity.Guard;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GuardRepository extends JpaRepository<Guard, UUID> {

    Optional<Guard> findByUserName(String username);
}
