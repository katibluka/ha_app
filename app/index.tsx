import { AntDesign } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { default as ig, default as img_1 } from "../../../images/download__31_-removebg-preview.png";

// Add this import for theme context
import { useAppTheme } from '@/src/contexts/ThemeContext';

let { width, height } = Dimensions.get("window");

export default function HomeScreen() {
  // Add theme hook
  const { theme } = useAppTheme();
  const { colors } = theme;
  
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: "heart",
      title: "Pet Adoption",
      description: "Find your perfect companion"
    },
    {
      icon: "medicinebox",
      title: "Vet Services",
      description: "Professional healthcare for pets"
    },
    {
      icon: "shoppingcart",
      title: "Pet Supplies",
      description: "Everything your pet needs"
    }
  ];

  return (
    <SafeAreaView edges={["bottom", "top"]} style={{ flex: 1 }}>
      <LinearGradient colors={[colors.primaryLight, colors.primary, colors.primaryDark]} style={{ flex: 1 }}>
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <View style={{ 
            width: width, 
            height: height * 0.3, 
            position: "relative",
            justifyContent: "center",
            alignItems: "center",
            paddingTop: height * 0.05
          }}>
            <View style={{ 
              width: width * 0.6, 
              height: width * 0.6, 
              borderRadius: width * 0.3, 
              justifyContent: "center", 
              alignItems: "center",
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.3)'
            }}>
              <Image 
                source={ig} 
                width={200} 
                height={200} 
                alt="home" 
                style={{ 
                  width: width * 0.45, 
                  height: width * 0.45,
                  resizeMode: "contain"
                }} 
              />
            </View>
            
            <Text style={{ 
              fontSize: width * 0.08, 
              color: colors.textOnPrimary, 
              fontWeight: "bold",
              marginTop: height * 0.03,
              textAlign: "center",
              textShadowColor: 'rgba(0, 0, 0, 0.3)',
              textShadowOffset: { width: 1, height: 1 },
              textShadowRadius: 2
            }}>
              Hayawani
            </Text>
          </View>

          {/* Welcome Message */}
          <View style={{ 
            width: width, 
            paddingHorizontal: width * 0.06,
            marginTop: height * 0.02
          }}>
            <Text style={{ 
              fontSize: width * 0.055, 
              color: colors.textOnPrimary, 
              textAlign: "center",
              lineHeight: width * 0.08
            }}>
              Welcome to Hayawani — where every paw matters.
            </Text>
          </View>

          {/* Features Section */}
          <View style={{ 
            width: width, 
            height: height * 0.25, 
            justifyContent: "center", 
            alignItems: "center",
            marginTop: height * 0.03
          }}>
            <View style={{ 
              width: width * 0.9, 
              height: height * 0.22, 
              borderRadius: 20,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.2)',
              flexDirection: "row",
              padding: width * 0.04
            }}>
              <View style={{ 
                width: "50%", 
                justifyContent: "center", 
                alignItems: "center" 
              }}>
                <Image 
                  source={img_1} 
                  width={200} 
                  height={200} 
                  alt="home" 
                  style={{ 
                    width: width * 0.35, 
                    height: height * 0.15,
                    resizeMode: "contain"
                  }} 
                />
              </View>
              
              <View style={{ 
                width: "50%", 
                justifyContent: "center", 
                paddingLeft: width * 0.03 
              }}>
                <Text style={{ 
                  fontSize: width * 0.045, 
                  color: colors.textOnPrimary, 
                  fontWeight: "600",
                  marginBottom: height * 0.01
                }}>
                  Our Services
                </Text>
                
                <View style={{ 
                  flexDirection: "row", 
                  alignItems: "center", 
                  marginBottom: height * 0.01 
                }}>
                  <AntDesign name="check-circle" size={width * 0.04} color={colors.accent} />
                  <Text style={{ 
                    fontSize: width * 0.035, 
                    color: colors.textOnPrimary, 
                    marginLeft: width * 0.02 
                  }}>
                    Pet Adoption
                  </Text>
                </View>
                
                <View style={{ 
                  flexDirection: "row", 
                  alignItems: "center", 
                  marginBottom: height * 0.01 
                }}>
                  <AntDesign name="check-circle" size={width * 0.04} color={colors.accent} />
                  <Text style={{ 
                    fontSize: width * 0.035, 
                    color: colors.textOnPrimary, 
                    marginLeft: width * 0.02 
                  }}>
                    Vet Services
                  </Text>
                </View>
                
                <View style={{ 
                  flexDirection: "row", 
                  alignItems: "center" 
                }}>
                  <AntDesign name="check-circle" size={width * 0.04} color={colors.accent} />
                  <Text style={{ 
                    fontSize: width * 0.035, 
                    color: colors.textOnPrimary, 
                    marginLeft: width * 0.02 
                  }}>
                    Pet Supplies
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Features Carousel */}
          <View style={{ 
            width: width, 
            height: height * 0.15,
            marginTop: height * 0.02
          }}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ 
                paddingHorizontal: width * 0.05 
              }}
            >
              {features.map((feature, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setActiveFeature(index)}
                  style={{
                    width: width * 0.25,
                    height: height * 0.13,
                    borderRadius: 15,
                    backgroundColor: activeFeature === index 
                      ? 'rgba(255, 255, 255, 0.3)' 
                      : 'rgba(255, 255, 255, 0.15)',
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: width * 0.03,
                    borderWidth: activeFeature === index ? 1 : 0,
                    borderColor: 'rgba(255, 255, 255, 0.4)'
                  }}
                >
                  <AntDesign 
                    name={feature.icon as any} 
                    size={width * 0.06} 
                    color={colors.textOnPrimary} 
                  />
                  <Text style={{
                    fontSize: width * 0.03,
                    color: colors.textOnPrimary,
                    marginTop: height * 0.005,
                    textAlign: "center"
                  }}>
                    {feature.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Mission Statement */}
          <View style={{ 
            width: width, 
            paddingHorizontal: width * 0.06,
            marginTop: height * 0.02,
            marginBottom: height * 0.03
          }}>
            <View style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 15,
              padding: width * 0.04,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.2)'
            }}>
              <Text style={{ 
                fontSize: width * 0.04, 
                color: colors.textOnPrimary, 
                textAlign: "center",
                lineHeight: width * 0.06
              }}>
                Built for those who protect animals with love.
              </Text>
            </View>
          </View>

          {/* Start Button */}
          <View style={{ 
            width: width, 
            height: height * 0.15, 
            justifyContent: "center", 
            alignItems: "center",
            marginBottom: height * 0.03
          }}>
            <TouchableOpacity 
              onPress={() => { router.push("/(drawer)") }} 
              style={{ 
                width: width * 0.7, 
                height: height * 0.07, 
                borderRadius: width * 0.1, 
                justifyContent: "center", 
                alignItems: "center", 
                backgroundColor: colors.accent,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 8
              }}
            >
              <Text style={{ 
                fontSize: width * 0.055, 
                color: colors.textOnPrimary, 
                fontWeight: "bold"
              }}>
                Get Started
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}