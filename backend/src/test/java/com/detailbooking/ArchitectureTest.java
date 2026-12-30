package com.detailbooking;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

/** Fails the build when a dependency points outwards. */
@AnalyzeClasses(packages = "com.detailbooking", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    @ArchTest
    static final ArchRule domain_uses_only_plain_java = classes()
            .that().resideInAPackage("..domain..")
            .should().onlyDependOnClassesThat().resideInAnyPackage("..domain..", "java..");

    @ArchTest
    static final ArchRule use_cases_know_only_the_domain = classes()
            .that().resideInAPackage("..application..")
            .should().onlyDependOnClassesThat().resideInAnyPackage("..application..", "..domain..", "java..");

    @ArchTest
    static final ArchRule web_does_not_reach_the_database = noClasses()
            .that().resideInAPackage("..adapter.web..")
            .should().dependOnClassesThat().resideInAnyPackage("..adapter.persistence..", "..config..");

    @ArchTest
    static final ArchRule database_does_not_reach_the_web = noClasses()
            .that().resideInAPackage("..adapter.persistence..")
            .should().dependOnClassesThat().resideInAnyPackage("..adapter.web..", "..config..");
}
